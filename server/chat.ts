import Anthropic from '@anthropic-ai/sdk'
import { makeAgentTools } from '../src/data/agentTools.ts'
import { todayInVietnam } from '../src/data/booking.ts'
import { FAQ_ITEMS } from '../src/data/faq.ts'
import { parseIntent, rankListings, type ChatReply, type ChatTurn, type Intent } from '../src/data/intent.ts'
import { DESTINATIONS, type TravelListing } from '../src/data/travelData.ts'
import { scrub, type makeJev } from './jev.ts'
import { InputError, type openStore } from './store.ts'

export type ClaudeClient = Pick<Anthropic, 'beta'>

export const claudeFromEnv = (): ClaudeClient | undefined =>
  process.env.ANTHROPIC_API_KEY ? new Anthropic({ timeout: 30_000, maxRetries: 1 }) : undefined

const system = () => `Bạn là trợ lý đặt chuyến đi của BảnMây Travel (homestay, xe cabin đêm, xe máy, tour săn mây ở vùng cao phía Bắc Việt Nam). Hôm nay là ${todayInVietnam()} (giờ Việt Nam).
Trả lời bằng ngôn ngữ khách dùng, ngắn gọn, văn bản thuần (khung chat không hiển thị markdown).
Giá, dịch vụ và chỗ trống lấy từ công cụ, không tự đoán. Vé xe cabin đặt ở trang /xe-cabin. Dự báo biển mây trên trang là mô phỏng.
open_booking_form chỉ đặt một nút "Mở phiếu" trong khung chat: khách tự bấm, tự nhập liên hệ và gửi. Không hỏi số điện thoại, họ tên hay giấy tờ.
Câu hỏi thường gặp:
${FAQ_ITEMS.map((item) => `- ${item.q} ${item.a}`).join('\n')}`

function turns(input: unknown): ChatTurn[] {
  const valid = Array.isArray(input) && input.length >= 1 && input.length <= 8 && input.every((turn) =>
    (turn?.role === 'user' || turn?.role === 'assistant')
    && typeof turn.content === 'string' && turn.content.trim() && turn.content.length <= 500)
  if (!valid || input[0].role !== 'user' || input.at(-1).role !== 'user') {
    throw new InputError('Tin nhắn không hợp lệ.')
  }
  return input.map(({ role, content }) => ({ role, content: scrub(content) }))
}

export function makeChat({ store, jev, claude }: {
  store: ReturnType<typeof openStore>
  jev: ReturnType<typeof makeJev> | null
  claude?: ClaudeClient
}) {
  async function askClaude(client: ClaudeClient, history: ChatTurn[], listings: TravelListing[]): Promise<ChatReply> {
    const booking: { listings: string[]; intent: Intent } = { listings: [], intent: {} }
    const tools = makeAgentTools({
      listings: () => listings,
      availability: async (checkIn, checkOut) => store.availability({ checkIn, checkOut }),
      openBooking: (listing, { checkIn, checkOut, guests, pickupCity }) => {
        booking.listings = [listing.id]
        booking.intent = { checkIn, guests, pickupCity, nights: (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000 }
        return true
      },
    })
    const messages: Anthropic.Beta.BetaMessageParam[] = [...history]

    for (let step = 0; step < 5; step++) {
      const response = await client.beta.messages.create({
        model: 'claude-opus-5-6',
        max_tokens: 16000,
        output_config: { effort: 'low' },
        cache_control: { type: 'ephemeral' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: system(),
        tools: tools.map((tool) => ({
          name: tool.name,
          description: tool.description,
          input_schema: tool.inputSchema as Anthropic.Beta.BetaTool.InputSchema,
        })),
        messages,
      })
      if (response.stop_reason === 'refusal') {
        return { reply: 'Mình chưa hỗ trợ được yêu cầu này. Bạn hỏi mình về chuyến đi nhé.', listings: [], intent: {}, engine: 'claude' }
      }
      if (response.stop_reason !== 'tool_use') {
        const reply = response.content.flatMap((block) => block.type === 'text' ? [block.text] : []).join('\n').trim()
        if (!reply) break
        return { reply, ...booking, engine: 'claude' }
      }
      messages.push({ role: 'assistant', content: response.content })
      const results: Anthropic.Beta.BetaToolResultBlockParam[] = []
      for (const block of response.content) {
        if (block.type !== 'tool_use') continue
        const tool = tools.find((item) => item.name === block.name)
        results.push({ type: 'tool_result', tool_use_id: block.id,
          ...(tool ? { content: await tool.execute(block.input as Record<string, unknown>) }
            : { content: 'Không có công cụ này.', is_error: true }) })
      }
      messages.push({ role: 'user', content: results })
    }
    throw new Error('Claude chưa trả lời xong')
  }

  // Không có Claude: Jev hiểu ý, câu trả lời soạn sẵn.
  async function askJev(history: ChatTurn[], listings: TravelListing[]): Promise<ChatReply> {
    const asked = history.filter((turn) => turn.role === 'user').map((turn) => turn.content)
    const latest = asked.at(-1)!
    const today = todayInVietnam()
    const ask = (text: string) => jev ? jev(text, listings).catch(() => null) : null
    let answer = await ask(latest)
    // Câu nối tiếp ("2 người thôi") cần các câu trước để Jev không quên sở thích
    const said = parseIntent(latest, today)
    if (asked.length > 1 && answer?.view === 'search' && answer.faq === undefined && !said?.destination && !said?.service) {
      answer = await ask(asked.slice(-3).join('. ').slice(-500))
    }
    // Giữ điều khách đã nói ở các câu trước, câu mới thắng câu cũ
    const earlier: Intent = asked.slice(0, -1).reduce((all, text) => ({ ...all, ...parseIntent(text, today) }), {})
    const intent: Intent = { ...earlier, ...answer?.intent, ...parseIntent(latest, today) }
    const base = { listings: [] as string[], intent, engine: 'jev' as const }

    if (answer?.faq !== undefined) return { ...base, reply: FAQ_ITEMS[answer.faq].a }
    if (answer && answer.view !== 'search') {
      return { ...base, view: answer.view, reply: {
        weather: 'Bạn xem mô phỏng biển mây ở nút bên dưới nhé.',
        lookup: 'Bạn tra cứu bằng mã đơn và số điện thoại ở nút bên dưới nhé.',
        plan: 'Bạn lập lịch trình trên bản đồ mây ở nút bên dưới nhé.',
        guide: 'Cẩm nang có danh sách đồ cần mang và mẹo đi đường.',
      }[answer.view] }
    }
    if (intent.service === 'cabin') {
      return { ...base, reply: 'Vé xe cabin đêm và chọn khoang giường nằm ở trang Xe cabin (/xe-cabin) trên thanh menu.' }
    }
    const found = rankListings(listings, intent, answer).slice(0, 3)
    if (found.length) {
      const place = DESTINATIONS.find((item) => item.id === intent.destination)?.name
      return { ...base, listings: found.map((item) => item.id),
        reply: `Mình thấy mấy lựa chọn hợp với bạn${place ? ` ở ${place}` : ''}. Bấm để mở phiếu đặt:` }
    }
    return { ...base, reply: 'Bạn muốn đi đâu (Tà Xùa, Y Tý, Mù Cang Chải, Hà Giang), ngày nào và mấy người? Ví dụ: "homestay Tà Xùa 2 người thứ 7".' }
  }

  return async (input: unknown): Promise<ChatReply> => {
    const history = turns(input)
    const { listings } = store.catalog()
    if (claude) {
      try {
        return await askClaude(claude, history, listings)
      } catch (error) {
        console.error('Lỗi Claude', error instanceof Anthropic.APIError ? error.status : (error as Error).message)
      }
    }
    return askJev(history, listings)
  }
}
