import { strict as assert } from 'node:assert'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { makeApi } from './api.ts'
import { addDays, planBudget, todayInVietnam, type AdminData, type Catalog, type PublicBooking } from '../src/data/booking.ts'

async function json<T>(response: Response) {
  return await response.json() as T
}

test('Đặt, quản lý và tra cứu bằng cơ sở dữ liệu dùng chung', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'banmay-test-'))
  const file = join(dir, 'test.sqlite')
  const key = randomBytes(32).toString('hex')
  const adminHash = createHash('sha256').update(key).digest('hex')

  async function start() {
    const app = makeApi({ file, adminHash })
    const server = createServer((req, res) => { void app.handle(req, res) })
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
    const address = server.address()
    assert(address && typeof address !== 'string')
    const origin = `http://127.0.0.1:${address.port}`
    return {
      close: async () => {
        await new Promise<void>((done) => server.close(() => done()))
        app.close()
      },
      request: (path: string, body?: object, cookie?: string, requestOrigin = origin) =>
        fetch(origin + '/api' + path, {
          method: body ? 'POST' : 'GET',
          headers: body ? { 'Content-Type': 'application/json', Origin: requestOrigin, Cookie: cookie ?? '' } : { Cookie: cookie ?? '' },
          body: body ? JSON.stringify(body) : undefined,
        }),
    }
  }

  let app = await start()
  t.after(async () => {
    await app.close()
    rmSync(dir, { recursive: true })
  })

  const request = (...args: Parameters<typeof app.request>) => app.request(...args)
  assert.equal((await request('/admin')).status, 401)
  assert.equal((await request('/admin', { action: 'order-delete' })).status, 401)

  const login = await request('/admin/login', { key })
  assert.equal(login.status, 200)
  const header = login.headers.get('set-cookie') ?? ''
  assert.match(header, /HttpOnly; SameSite=Strict/)
  const cookie = header.split(';')[0]
  assert.equal((await request('/admin', { action: 'order-delete' }, cookie, 'https://example.invalid')).status, 403)
  const initial = await json<AdminData>(login)
  assert.deepEqual(initial.bookings, [])
  assert.deepEqual(initial.reviews, [])
  const listing = initial.listings.find((item) => item.category === 'homestay')!
  const update = await request('/admin', { action: 'listing-update', id: listing.id, patch: { price: 777000, roomsLeft: 1 } }, cookie)
  assert.equal(update.status, 200)
  const updated = (await json<AdminData>(update)).listings.find((item) => item.id === listing.id)!
  assert.equal(updated.price, 777000)
  assert.equal(updated.packages[0].price, listing.packages[0].price + 777000 - listing.price)

  const checkIn = addDays(todayInVietnam(), 4)
  const checkOut = addDays(checkIn, 1)
  const data = { offer: { kind: 'listing', id: listing.id }, packageId: updated.packages[0].id,
    checkIn, checkOut, pickupCity: 'Hà Nội', guests: 2, addCabinBus: false, addMotorbike: false, note: 'Ghi chú kiểm thử',
    requestId: randomUUID(), customerName: 'Khách Kiểm Thử', phone: '0900000001', quotedTotal: updated.packages[0].price }
  assert.equal((await request('/bookings', { ...data, checkOut: checkIn })).status, 400)
  assert.equal((await request('/bookings', { ...data, quotedTotal: 1 })).status, 409)
  const other = { ...data, requestId: randomUUID(), phone: '0900000002' }
  const [left, right] = await Promise.all([
    request('/bookings', data),
    request('/bookings', other),
  ])
  assert.deepEqual([left.status, right.status].sort(), [201, 409])
  const winner = left.status === 201 ? left : right
  const order = await json<PublicBooking & { customerName?: string }>(winner)
  assert.match(order.code, /^BM-[A-Z0-9]{32}$/)
  assert.equal(order.customerName, undefined)
  const available = await request(`/availability?checkIn=${checkIn}&checkOut=${checkOut}`)
  assert.equal((await json<Record<string, number>>(available))[listing.id], 0)
  const retried = await request('/bookings', left.status === 201 ? data : other)
  assert.equal((await json<PublicBooking>(retried)).code, order.code)

  await app.close()
  app = await start()
  const adminResponse = await request('/admin', undefined, cookie)
  assert.equal(adminResponse.status, 200)
  const saved = (await json<AdminData>(adminResponse)).bookings[0]
  assert.equal(saved.code, order.code)
  assert.equal(saved.customerName, data.customerName)
  assert.equal((await request('/lookup', { code: order.code, phone: '0900000003' })).status, 404)
  assert.equal((await request('/lookup', {})).status, 400)
  const lookup = await json<PublicBooking & { phone?: string; note?: string }>(await request('/lookup', { code: order.code, phone: saved.phone }))
  assert.equal(lookup.code, order.code)
  assert.equal(lookup.phone, undefined)
  assert.equal(lookup.note, undefined)
  const reduction = await request('/admin', { action: 'listing-update', id: listing.id, patch: { roomsLeft: 0 } }, cookie)
  assert.equal(reduction.status, 409)
  const cancelled = await request('/admin', { action: 'order-status', code: order.code, status: 'Đã huỷ' }, cookie)
  assert.equal(cancelled.status, 200)
  assert.equal((await json<Record<string, number>>(await request(`/availability?checkIn=${checkIn}&checkOut=${checkOut}`)))[listing.id], 1)

  const cabin = { ...data, offer: { kind: 'cabin', city: 'Hà Nội', destinationId: 'taxua', pods: ['A1'] },
    guests: 1, packageId: 'pod-ticket', requestId: randomUUID() }
  const { PICKUP_FARES } = await import('../src/data/travelData.ts')
  cabin.quotedTotal = PICKUP_FARES.find((fare) => fare.city === 'Hà Nội')!.roundTripK * 1000
  assert.equal((await request('/bookings', cabin)).status, 201)
  const cabinPath = `/cabin?city=H%C3%A0+N%E1%BB%99i&destination=taxua&checkIn=${checkIn}&checkOut=${checkOut}`
  assert.deepEqual((await json<{ occupied: string[] }>(await request(cabinPath))).occupied, ['A1'])
  assert.equal((await request('/bookings', { ...cabin, requestId: randomUUID() })).status, 409)

  const motorbike = initial.listings.find((item) => item.category === 'motorbike')!
  const updateBike = await request('/admin', { action: 'listing-update', id: motorbike.id, patch: { price: 200000 } }, cookie)
  const pricedBike = (await json<AdminData>(updateBike)).listings.find((item) => item.id === motorbike.id)!
  const model = pricedBike.packages.find((item) => item.id === 'pg1')!
  const bike = { ...data, offer: { kind: 'bike', id: motorbike.id, model: model.id, quantity: 2, days: 3 },
    checkOut: addDays(checkIn, 3), requestId: randomUUID(), packageId: model.id, quotedTotal: model.price * 6 }
  const bikeResponse = await request('/bookings', bike)
  assert.equal(bikeResponse.status, 201)
  assert.equal((await json<PublicBooking>(bikeResponse)).totalPrice, 1860000)

  const plan = { kind: 'plan' as const, destinationId: 'taxua' as const, days: 3, guests: 3, pickupCity: 'Hà Nội',
    tier: 'budget' as const, includeMotorbike: true, spotIds: ['song-lung'] }
  const budget = planBudget(plan)!
  const planResponse = await request('/bookings', { ...data, offer: plan, checkOut: addDays(checkIn, 2),
    guests: plan.guests, requestId: randomUUID(), packageId: 'plan', quotedTotal: budget.groupTotal })
  assert.equal(planResponse.status, 201)
  assert.equal((await json<PublicBooking>(planResponse)).totalPrice, budget.groupTotal)

  assert.equal((await request('/reviews', { author: 'Người kiểm thử', destination: 'taxua', rating: 5,
    content: 'Một đánh giá dùng để kiểm thử.' })).status, 201)
  assert.deepEqual((await json<Catalog>(await request('/catalog'))).reviews, [])
  const adminReviews = (await json<AdminData>(await request('/admin', undefined, cookie))).reviews
  assert.equal(adminReviews[0].pending, true)
  assert.equal((await request('/admin', { action: 'review-publish', id: adminReviews[0].id }, cookie)).status, 200)
  assert.equal((await json<Catalog>(await request('/catalog'))).reviews.length, 1)

  assert.equal((await request('/admin/logout', {}, cookie)).status, 200)
  assert.equal((await request('/admin', undefined, cookie)).status, 401)
})
