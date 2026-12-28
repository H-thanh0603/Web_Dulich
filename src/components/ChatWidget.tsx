import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, X } from 'lucide-react'
import { api } from '../data/api'
import type { ChatReply, ChatTurn, Intent } from '../data/intent'
import { formatVnd, type DestinationId, type TravelListing } from '../data/travelData'

interface ChatWidgetProps {
  listings: TravelListing[]
  onBook: (listing: TravelListing, intent: Intent) => void
  onView: (view: NonNullable<ChatReply['view']>, destination?: DestinationId) => void
}

type Message = ChatTurn & Partial<Pick<ChatReply, 'listings' | 'intent' | 'view'>>

const VIEW_LABELS = { weather: 'Xem biển mây', lookup: 'Tra cứu đơn', plan: 'Mở bản đồ mây', guide: 'Mở cẩm nang' }
const BUTTON = 'block w-full rounded-xl bg-white px-3 py-2 text-left text-xs font-bold text-forest-800 ring-1 ring-forest-900/15 hover:bg-forest-50'

export function ChatWidget({ listings, onBook, onView }: ChatWidgetProps) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [messages, busy, open])

  const send = async (event: React.FormEvent) => {
    event.preventDefault()
    const content = draft.trim()
    if (!content || busy) return
    const next: Message[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setDraft('')
    setBusy(true)
    // Máy chủ nhận tối đa 8 lượt, lượt đầu phải là của khách
    const recent = next.slice(-7)
    const history = recent.slice(recent.findIndex((m) => m.role === 'user'))
      .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }))
    try {
      const { reply, ...rest } = await api.chat(history)
      setMessages([...next, { role: 'assistant', content: reply, ...rest }])
    } catch (error) {
      setMessages([...next, { role: 'assistant', content: error instanceof Error ? error.message : 'Chưa gửi được tin nhắn.' }])
    } finally {
      setBusy(false)
    }
  }

  const act = (run: () => void) => {
    setOpen(false)
    run()
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Mở trợ lý chuyến đi"
        className="fixed right-4 bottom-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-forest-800 text-white shadow-lg hover:bg-forest-900"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </button>
    )
  }

  return (
    <section
      aria-label="Trợ lý chuyến đi"
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
      className="fixed right-4 bottom-4 z-40 flex h-[min(540px,75dvh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-forest-900/15 bg-cloud text-ink shadow-2xl"
    >
      <div className="flex items-center justify-between bg-forest-800 px-4 py-3 text-white">
        <h2 className="text-sm font-extrabold">Trợ lý chuyến đi</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label="Đóng trợ lý" className="rounded-lg p-1 hover:bg-white/15">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div ref={logRef} role="log" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 text-sm">
        <p className="mr-8 rounded-2xl bg-white px-3 py-2">Bạn muốn đi đâu? Hỏi mình về homestay, xe máy, tour hoặc chính sách đặt chỗ.</p>
        {messages.map((message, index) => (
          <div key={index} className={message.role === 'user' ? 'ml-8' : 'mr-8 space-y-2'}>
            <p className={`rounded-2xl px-3 py-2 whitespace-pre-wrap ${message.role === 'user' ? 'bg-forest-800 text-white' : 'bg-white'}`}>
              {message.content}
            </p>
            {message.listings?.map((id) => {
              const listing = listings.find((item) => item.id === id)
              return listing && (
                <button key={id} type="button" className={BUTTON} onClick={() => act(() => onBook(listing, message.intent ?? {}))}>
                  {listing.title}
                  <span className="block font-medium text-ink-muted">{formatVnd(listing.price)}{listing.unit} · Mở phiếu</span>
                </button>
              )
            })}
            {message.view && (
              <button type="button" className={BUTTON} onClick={() => act(() => onView(message.view!, message.intent?.destination))}>
                {VIEW_LABELS[message.view]}
              </button>
            )}
          </div>
        ))}
        {busy && <p className="text-xs text-ink-muted">Đang trả lời…</p>}
      </div>

      <form onSubmit={send} className="flex gap-2 border-t border-rule bg-white p-2">
        <label htmlFor="bm-chat-input" className="sr-only">Tin nhắn</label>
        <input
          ref={inputRef}
          id="bm-chat-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={500}
          placeholder="Nhập câu hỏi…"
          className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-forest-900/18 px-3 text-sm"
        />
        <button type="submit" disabled={busy || !draft.trim()} aria-label="Gửi" className="flex w-11 items-center justify-center rounded-xl bg-forest-800 text-white disabled:opacity-40">
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  )
}
