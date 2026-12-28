import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { makeApi } from './api.ts'
import { claudeFromEnv } from './chat.ts'
import { SECURITY_HEADERS } from './headers.ts'

process.umask(0o077)
const root = resolve(process.env.BANMAY_DIST ?? 'dist')
const origin = process.env.BANMAY_ORIGIN
const adminHash = process.env.BANMAY_ADMIN_KEY_SHA256
if (!existsSync(resolve(root, 'index.html'))) throw new Error('Chưa có bản build. Hãy chạy pnpm build.')
if (process.env.NODE_ENV === 'production') {
  if (!origin || new URL(origin).origin !== origin || !origin.startsWith('https://')) {
    throw new Error('BANMAY_ORIGIN phải là origin HTTPS của website.')
  }
  if (!adminHash || !/^[a-f0-9]{64}$/i.test(adminHash)) throw new Error('Thiếu khóa quản trị hợp lệ.')
  if (!process.env.BANMAY_DB) throw new Error('BANMAY_DB phải trỏ tới ổ đĩa bền vững.')
}
const api = makeApi({ file: resolve(process.env.BANMAY_DB ?? '.data/banmay.sqlite'), origin, adminHash, trustProxy: process.env.BANMAY_TRUST_PROXY === '1',
  jevKey: process.env.TYPESAFE_API_KEY, claude: claudeFromEnv() })
const routes = new Set(['/', '/xe-cabin', '/homestay', '/thue-xe-may', '/ban-do-may', '/cam-nang', '/admin', '/quyen-rieng-tu'])
const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}
const server = createServer((request, response) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.setHeader(name, value)
  if (origin?.startsWith('https:')) response.setHeader('Strict-Transport-Security', 'max-age=31536000')
  const path = (request.url ?? '/').split('?')[0]
  if (path.startsWith('/api/')) {
    void api.handle(request, response)
    return
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const page = path.replace(/\/+$/, '') || '/'
  const asset = /^\/(?:assets|images)\/[\w.-]+$/.test(path) || path === '/favicon.svg'
  const pottery = page === '/dat-va-lua' || page === '/dat-va-lua/index.html'
  const file = resolve(root, asset ? path.slice(1) : pottery ? 'dat-va-lua/index.html' : 'index.html')
  const extension = extname(file)
  if ((asset || pottery || routes.has(page)) && mime[extension] && existsSync(file) && statSync(file).isFile()) {
    if (page === '/admin') response.setHeader('X-Robots-Tag', 'noindex')
    response.writeHead(200, { 'Content-Type': mime[extension],
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' })
    if (request.method === 'HEAD') response.end()
    else createReadStream(file).on('error', () => response.destroy()).pipe(response)
    return
  }
  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Không tìm thấy trang.')
})
server.on('close', api.close)
server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
  console.log(`BảnMây Travel đang chạy tại http://127.0.0.1:${process.env.PORT ?? 4173}`)
})
