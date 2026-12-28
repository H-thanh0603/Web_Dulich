import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { addDays, todayInVietnam } from '../src/data/booking.ts'
import { TRAVEL_LISTINGS } from '../src/data/travelData.ts'
import { makeChat, type ClaudeClient } from './chat.ts'
import type { openStore } from './store.ts'

const store = { catalog: () => ({ listings: TRAVEL_LISTINGS }), availability: () => ({}) } as unknown as ReturnType<typeof openStore>
const ask = (content: string) => [{ role: 'user', content }]

test('Chat: không có khóa nào vẫn trả lời bằng luật và giữ ngữ cảnh', async () => {
  const chat = makeChat({ store, jev: null })
  const reply = await chat([...ask('homestay tà xùa'), { role: 'assistant', content: 'Dạ' }, ...ask('2 người')])
  assert.deepEqual(reply.intent, { destination: 'taxua', service: 'homestay', guests: 2 })
  assert(reply.listings.length > 0)
  await assert.rejects(() => chat([{ role: 'system', content: 'x' }]), /không hợp lệ/)
  await assert.rejects(() => chat(ask('a'.repeat(501))), /không hợp lệ/)
})

test('Chat: chạy công cụ của Claude, chỉ tạo nút mở phiếu', async () => {
  const sent: { messages: unknown[] }[] = []
  const checkIn = addDays(todayInVietnam(), 3)
  const replies = [
    { stop_reason: 'tool_use', content: [{ type: 'tool_use', id: 't1', name: 'open_booking_form',
      input: { listingId: TRAVEL_LISTINGS[0].id, checkIn, checkOut: addDays(checkIn, 2), guests: 2 } }] },
    { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Bấm nút để mở phiếu.' }] },
  ]
  const claude = { beta: { messages: { create: async (params: { messages: unknown[] }) => {
    sent.push(structuredClone({ messages: params.messages }))
    return replies.shift()
  } } } } as unknown as ClaudeClient

  const reply = await makeChat({ store, jev: null, claude })(ask('đặt giúp mình, số 0987654321'))

  assert.equal(reply.engine, 'claude')
  assert.deepEqual(reply.listings, [TRAVEL_LISTINGS[0].id])
  assert.equal(reply.intent.nights, 2)
  assert(!JSON.stringify(sent).includes('0987654321'))
  assert.match(JSON.stringify(sent[1].messages.at(-1)), /tool_result.*opened/)
})
