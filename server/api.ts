import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { makeChat, type ClaudeClient } from './chat.ts'
import { makeJev } from './jev.ts'
import { InputError, object, openStore } from './store.ts'

const sessionAge = 8 * 60 * 60
const hash = (value: string) => createHash('sha256').update(value).digest('hex')

async function jsonBody(request: IncomingMessage) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new InputError('Định dạng yêu cầu không hợp lệ.', 415)
  }
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 16384) {
      request.resume()
      throw new InputError('Yêu cầu vượt quá dung lượng cho phép.', 413)
    }
    chunks.push(chunk)
  }
  try {
    return object(JSON.parse(Buffer.concat(chunks).toString('utf8')))
  } catch {
    throw new InputError('Dữ liệu JSON không hợp lệ.')
  }
}

export function makeApi({ file, origin, adminHash, trustProxy = false, jevKey, claude }: { file: string; origin?: string; adminHash?: string; trustProxy?: boolean; jevKey?: string; claude?: ClaudeClient }) {
  const store = openStore(file)
  const jev = jevKey ? makeJev(jevKey) : null
  const chat = makeChat({ store, jev, claude })
  const secure = origin?.startsWith('https:') ?? false
  const cookieName = secure ? '__Host-banmay-admin' : 'banmay-admin'
  const credential = /^[a-f\d]{64}$/i.test(adminHash ?? '') ? adminHash!.toLowerCase() : ''

  function reply(response: ServerResponse, status: number, body: unknown) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' })
    response.end(JSON.stringify(body))
  }

  function cookie(response: ServerResponse, value: string, age: number) {
    response.setHeader('Set-Cookie', `${cookieName}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? '; Secure' : ''}`)
  }

  function token(request: IncomingMessage) {
    return request.headers.cookie?.split(/;\s*/).find((item) => item.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) ?? ''
  }

  function authorized(request: IncomingMessage) {
    const session = token(request)
    return Boolean(credential && /^[a-f0-9]{64}$/.test(session)
      && store.db.prepare('SELECT 1 FROM sessions WHERE token = ? AND credential = ? AND expires > ?')
        .get(hash(session), credential, Date.now()))
  }

  function limit(bucket: string, max: number, windowMs: number) {
    const now = Date.now()
    store.db.prepare('DELETE FROM rate_limits WHERE expires <= ?').run(now)
    const result = store.db.prepare(`
      INSERT INTO rate_limits VALUES (?, 1, ?)
      ON CONFLICT(bucket) DO UPDATE SET hits = MIN(hits + 1, ?) RETURNING hits, expires
    `).get(bucket, now + windowMs, max + 1) as { hits: number; expires: number }
    if (result.hits > max) throw new InputError('Quá nhiều yêu cầu. Hãy thử lại sau.', 429)
  }

  const handle = async (request: IncomingMessage, response: ServerResponse) => {
    try {
      const url = new URL(request.url ?? '/', 'http://localhost')
      const endpoint = url.pathname
      const method = request.method
      const forwarded = request.headers['x-real-ip']
      const ip = trustProxy && request.socket.remoteAddress === '127.0.0.1'
        && typeof forwarded === 'string' && isIP(forwarded) ? forwarded : request.socket.remoteAddress ?? 'unknown'
      if (method === 'POST') {
        const expectedOrigin = origin ?? `http://${request.headers.host}`
        if (request.headers.origin !== expectedOrigin || request.headers['sec-fetch-site'] === 'cross-site') {
          throw new InputError('Nguồn yêu cầu không hợp lệ.', 403)
        }
      }

      if (method === 'GET' && endpoint === '/api/catalog') return reply(response, 200, store.catalog())
      if (method === 'GET' && endpoint === '/api/availability') {
        return reply(response, 200, store.availability(Object.fromEntries(url.searchParams)))
      }
      if (method === 'GET' && endpoint === '/api/cabin') {
        return reply(response, 200, { occupied: store.occupied(Object.fromEntries(url.searchParams)) })
      }
      if (method === 'POST' && endpoint === '/api/intent') {
        if (!jev) throw new InputError('Chưa cấu hình Jev trên máy chủ.', 503)
        const { query } = await jsonBody(request)
        if (typeof query !== 'string' || query.trim().length < 2 || query.length > 200) {
          throw new InputError('Câu tìm kiếm không hợp lệ.')
        }
        limit(`intent:${ip}`, 120, 10 * 60000)
        limit('intent:all', 5000, 24 * 60 * 60000) // trần chi phí mỗi ngày
        return reply(response, 200, await jev(query.trim(), store.catalog().listings))
      }
      if (method === 'POST' && endpoint === '/api/chat') {
        const { messages } = await jsonBody(request)
        limit(`chat:${ip}`, 30, 10 * 60000)
        limit('chat:all', 300, 24 * 60 * 60000) // trần chi phí mỗi ngày
        return reply(response, 200, await chat(messages))
      }
      if (method === 'POST' && endpoint === '/api/bookings') {
        limit(`booking:${ip}`, 40, 10 * 60000)
        return reply(response, 201, store.book(await jsonBody(request)))
      }
      if (method === 'POST' && endpoint === '/api/lookup') {
        limit(`lookup:${ip}`, 60, 10 * 60000)
        return reply(response, 200, store.lookup(await jsonBody(request)))
      }
      if (method === 'POST' && endpoint === '/api/reviews') {
        limit(`review:${ip}`, 15, 60 * 60000)
        store.submitReview(await jsonBody(request))
        return reply(response, 201, { ok: true })
      }
      if (method === 'POST' && endpoint === '/api/admin/login') {
        if (!credential) throw new InputError('Quản trị viên chưa được cấu hình trên máy chủ.', 503)
        limit(`admin:${ip}`, 12, 15 * 60000)
        const input = await jsonBody(request)
        if (typeof input.key !== 'string' || !/^[a-f0-9]{64}$/i.test(input.key)
          || !timingSafeEqual(Buffer.from(hash(input.key.trim()), 'hex'), Buffer.from(credential, 'hex'))) {
          throw new InputError('Khóa quản trị không hợp lệ.', 401)
        }
        store.db.prepare('DELETE FROM sessions WHERE expires <= ? OR credential <> ?').run(Date.now(), credential)
        const existing = token(request)
        if (existing) store.db.prepare('DELETE FROM sessions WHERE token = ?').run(hash(existing))
        const session = randomBytes(32).toString('hex')
        store.db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(hash(session), credential, Date.now() + sessionAge * 1000)
        cookie(response, session, sessionAge)
        return reply(response, 200, store.adminData())
      }
      if (method === 'POST' && endpoint === '/api/admin/logout') {
        const session = token(request)
        if (session) store.db.prepare('DELETE FROM sessions WHERE token = ?').run(hash(session))
        cookie(response, '', 0)
        return reply(response, 200, { ok: true })
      }
      if ((method === 'GET' || method === 'POST') && endpoint === '/api/admin') {
        if (!authorized(request)) throw new InputError('Vui lòng đăng nhập quản trị.', 401)
        if (method === 'GET') return reply(response, 200, store.adminData())
        const body = await jsonBody(request)
        if (!authorized(request)) throw new InputError('Phiên quản trị đã hết hạn.', 401)
        return reply(response, 200, store.adminAction(body))
      }
      return reply(response, 404, { error: 'Không tìm thấy địa chỉ API.' })
    } catch (error) {
      if (error instanceof InputError) return reply(response, error.status, { error: error.message })
      console.error('Lỗi API', error instanceof Error ? error.name : 'UnknownError')
      return reply(response, 500, { error: 'Hệ thống gặp lỗi. Vui lòng thử lại.' })
    }
  }

  return { handle, close: () => store.db.close() }
}
