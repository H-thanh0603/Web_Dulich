import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { makeJev } from './jev.ts'
import { makeAgentTools } from '../src/data/agentTools.ts'
import { addDays, todayInVietnam } from '../src/data/booking.ts'
import { applyIntent, matchListings, mergeIntent, parseIntent, rankListings } from '../src/data/intent.ts'
import { TRAVEL_LISTINGS } from '../src/data/travelData.ts'

const today = '2026-12-28' // thứ Hai

test('Hiểu câu tiếng Việt có và không dấu', () => {
  assert.deepEqual(parseIntent('homestay tà xùa 2 người thứ 7 dưới 700k', today),
    { destination: 'taxua', service: 'homestay', guests: 2, checkIn: '2027-01-02', maxPrice: 700_000 })
  assert.deepEqual(parseIntent('xe cabin di ha giang tu hai phong 3n2d 5/1', today),
    { pickupCity: 'Hải Phòng', destination: 'hagiang', service: 'cabin', checkIn: '2027-01-05', nights: 2 })
  assert.equal(parseIntent('combo dưới 1tr5', today)?.maxPrice, 1_500_000)
  assert.equal(parseIntent('đi từ Hải Phòng', today)?.service, undefined)
  assert.equal(parseIntent('31/2', today), null)
  assert.equal(parseIntent('cẩm nang vén mây', today), null)
})

test('Áp ý định vào bộ lọc và danh mục', () => {
  const filters = { service: 'combo' as const, destination: 'taxua' as const, pickupCity: 'Hà Nội',
    guests: 2, checkIn: '2027-01-10', checkOut: '2027-01-12' }
  assert.equal(applyIntent(filters, { checkIn: '2027-02-01' }).checkOut, '2027-02-03')
  assert.deepEqual(applyIntent(filters, {}), filters)
  assert(matchListings(TRAVEL_LISTINGS, { service: 'homestay', maxPrice: 700_000 })
    .every((item) => item.category === 'homestay' && item.price <= 700_000))
  assert.deepEqual(matchListings(TRAVEL_LISTINGS, { guests: 2 }), [])
})

test('Công cụ WebMCP kiểm tra đầu vào và không ghi đè phiếu đang mở', async () => {
  let open = false
  const tools = makeAgentTools({
    listings: () => TRAVEL_LISTINGS,
    availability: async () => ({}),
    openBooking: () => !open && (open = true),
  })
  const call = async (name: string, input: Record<string, unknown>) =>
    JSON.parse(await tools.find((item) => item.name === name)!.execute(input))
  const checkIn = addDays(todayInVietnam(), 3)
  const booking = { listingId: TRAVEL_LISTINGS[0].id, checkIn, checkOut: addDays(checkIn, 1), guests: 2 }

  assert((await call('search_services', { destination: 'taxua' })).length > 0)
  assert((await call('check_availability', { checkIn: '2000-01-01', checkOut: '2000-01-02' })).error)
  assert((await call('open_booking_form', { ...booking, guests: 99 })).error)
  assert((await call('open_booking_form', { ...booking, listingId: 'x' })).error)
  assert.equal(open, false)
  assert((await call('open_booking_form', booking)).opened)
  assert((await call('open_booking_form', booking)).error)
})

test('Jev: che số điện thoại, bỏ câu trả lời thiếu chắc chắn, không gọi lại câu cũ', async () => {
  const sent: string[] = []
  const jev = makeJev('test-key', async (_url, init) => {
    sent.push(String(init!.body))
    return Response.json({ answers: {
      view: { choice: 'search', confidence: 0.9 }, service: { choice: 'homestay', confidence: 0.9 },
      destination: { choice: 'yty', confidence: 0.3 }, guests: { choice: '2', confidence: 1 },
      fit0: { noul: 0.2 }, fit1: { noul: 0.95 },
    } })
  })
  const result = await jev('phòng cho hai vợ chồng, gọi 0987 654 321', TRAVEL_LISTINGS)
  await jev('phòng cho hai vợ chồng, gọi 0987 654 321', TRAVEL_LISTINGS)

  assert.equal(sent.length, 1)
  assert(!sent[0].includes('654'))
  assert.deepEqual(result.intent, { service: 'homestay', guests: 2 })
  assert.deepEqual(result.fits, [{ id: TRAVEL_LISTINGS[1].id, score: 0.95 }])
  assert.equal(mergeIntent({ guests: 4 }, result)?.guests, 4)
  assert.deepEqual(rankListings(TRAVEL_LISTINGS, result.intent, result).map((item) => item.id), [TRAVEL_LISTINGS[1].id])
  assert.equal(parseIntent('thứ 7 tuần sau', today)?.checkIn, '2027-01-09')
})
