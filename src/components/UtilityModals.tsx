import { useState } from 'react'
import {
  Clock,
  Heart,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react'
import {
  DESTINATIONS,
  formatVnd,
  type DestinationId,
  type JournalArticle,
  type TravelerReview,
  type TravelListing,
} from '../data/travelData'
import { api } from '../data/api'
import type { PublicBooking } from '../data/booking'
import { ModalDialog } from './ModalDialog'

interface OrderLookupModalProps {
  open: boolean
  onClose: () => void
  initialQuery?: string
  initialPhone?: string
}

export function OrderLookupModal({ open, onClose, initialQuery = '', initialPhone = '' }: OrderLookupModalProps) {
  const [code, setCode] = useState(initialQuery)
  const [phone, setPhone] = useState(initialPhone)
  const [order, setOrder] = useState<PublicBooking | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const lookup = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setOrder(null)
    setError('')
    try {
      setOrder(await api.lookup(code.trim(), phone.trim()))
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Không tra cứu được đơn.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ModalDialog open={open} onClose={onClose} title="Tra cứu đơn đặt dịch vụ"
      subtitle="Nhập mã đơn và số điện thoại đã dùng khi đặt." size="md">
      <form onSubmit={(event) => void lookup(event)} className="space-y-3">
        <label className="block text-sm font-semibold">
          Mã đơn
          <input type="text" required maxLength={35} autoComplete="off" value={code} disabled={busy}
            onChange={(event) => { setCode(event.target.value); setOrder(null); setError('') }}
            className="mt-1 block min-h-[44px] w-full rounded-xl border border-rule px-3" />
        </label>
        <label className="block text-sm font-semibold">
          Số điện thoại đặt chỗ
          <input type="tel" required maxLength={25} autoComplete="tel" value={phone} disabled={busy}
            onChange={(event) => { setPhone(event.target.value); setOrder(null); setError('') }}
            className="mt-1 block min-h-[44px] w-full rounded-xl border border-rule px-3" />
        </label>
        <button type="submit" disabled={busy} className="rounded-xl bg-forest-800 px-4 py-2 text-sm font-bold text-white">
          {busy ? 'Đang tra cứu…' : 'Tra cứu'}
        </button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm font-semibold text-rose-800">{error}</p>}
      {order && (
        <section aria-live="polite" className="mt-4 space-y-2 rounded-xl border border-rule bg-cloud p-4 text-sm">
          <p className="break-all font-mono text-xs">{order.code}</p>
          <p className="font-bold">{order.status}</p>
          <p>{order.serviceTitle} · {order.packageName}</p>
          <p>{order.checkIn} → {order.checkOut} · {order.guests} khách</p>
          <p className="font-semibold">{formatVnd(order.totalPrice)}</p>
        </section>
      )}
    </ModalDialog>
  )
}

/* 2. WISHLIST DIALOG */
interface WishlistModalProps {
  open: boolean
  onClose: () => void
  savedListings: TravelListing[]
  onRemove: (id: string) => void
  onSelectListing: (listing: TravelListing) => void
}

export function WishlistModal({
  open,
  onClose,
  savedListings,
  onRemove,
  onSelectListing,
}: WishlistModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Danh sách đã lưu"
      subtitle="So sánh nhanh các homestay, combo và trải nghiệm bạn đang cân nhắc"
      headerBadge={`ĐÃ LƯU (${savedListings.length})`}
      size="md"
    >
      {savedListings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest-900/15 bg-cloud/60 p-8 text-center">
          <Heart className="mx-auto h-8 w-8 text-forest-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-ink">Chưa có dịch vụ nào được lưu</p>
          <p className="mt-1 text-xs text-ink-muted">
            Bấm biểu tượng trái tim trên bất kỳ homestay hay combo nào để lưu lại xem sau.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {savedListings.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3.5 rounded-2xl border border-forest-900/10 bg-white p-3"
            >
              <img
                src={item.image}
                alt={item.title}
                fetchPriority="low"
                width={96}
                height={72}
                className="h-18 w-24 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold text-ink">{item.title}</div>
                <div className="text-xs text-ink-muted">{item.location}</div>
                <div className="tabular-nums mt-1 font-mono text-sm font-extrabold text-forest-700">
                  {formatVnd(item.price)}
                  <span className="font-sans text-xs font-normal text-ink-muted">{item.unit}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onSelectListing(item)
                  }}
                  className="min-h-[38px] rounded-full bg-forest-800 px-3.5 text-xs font-bold text-white hover:bg-forest-700"
                >
                  Đặt ngay
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Xóa ${item.title} khỏi danh sách đã lưu`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-forest-900/12 text-ink-muted hover:bg-sunset-50 hover:text-sunset-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalDialog>
  )
}

/* 3. SUBMIT REVIEW DIALOG */
interface SubmitReviewModalProps {
  open: boolean
  onClose: () => void
  onSubmitReview: (review: Pick<TravelerReview, 'author' | 'destination' | 'rating' | 'content'>) => Promise<void>
}

export function SubmitReviewModal({
  open,
  onClose,
  onSubmitReview,
}: SubmitReviewModalProps) {
  const [author, setAuthor] = useState('')
  const [destination, setDestination] = useState<DestinationId>('taxua')
  const [rating, setRating] = useState(5)
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (author.trim().length < 2 || content.trim().length < 15) {
      setError('Vui lòng nhập tên của bạn và nội dung chia sẻ tối thiểu 15 ký tự.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmitReview({ author, destination, rating, content })
      onClose()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chưa gửi được đánh giá.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Gửi đánh giá & trải nghiệm chuyến đi"
      subtitle="Chia sẻ góc nhìn chân thực giúp những người đi sau chuẩn bị hành trình tốt hơn"
      headerBadge="CỘNG ĐỒNG BẢNMÂY"
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="rev-author" className="block text-xs font-bold text-ink">
            Tên hiển thị
          </label>
          <input
            id="rev-author" maxLength={80}
            type="text"
            required
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value)
              setError('')
            }}
            placeholder="Ví dụ: Khánh Linh"
            className="mt-1 min-h-[46px] w-full rounded-xl border border-forest-900/18 bg-white px-3.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="rev-dest" className="block text-xs font-bold text-ink">
              Điểm đã ghé
            </label>
            <select
              id="rev-dest"
              value={destination}
              onChange={(e) => setDestination(e.target.value as DestinationId)}
              className="mt-1 min-h-[46px] w-full rounded-xl border border-forest-900/18 bg-white px-3 text-sm font-semibold"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-bold text-ink">Mức độ hài lòng</span>
            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Đánh giá ${star} sao`}
                  className="p-0.5"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating
                        ? 'fill-sunset-500 text-sunset-500'
                        : 'text-forest-200'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="rev-body" className="block text-xs font-bold text-ink">
            Trải nghiệm của bạn
          </label>
          <textarea
            id="rev-body"
            rows={4}
            required
            value={content}
            onChange={(e) => {
              setContent(e.target.value)
              setError('')
            }}
            placeholder="Kể về biển mây, chất lượng xe cabin, homestay hoặc món ngon bạn thích nhất..."
            className="mt-1 w-full rounded-xl border border-forest-900/18 bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-sunset-700">
            {error}
          </p>
        )}

        <button
          type="submit" disabled={busy}
          className="min-h-[46px] w-full rounded-full bg-sunset-500 text-sm font-extrabold text-white hover:bg-sunset-600"
        >
          Đăng chia sẻ ngay
        </button>
      </form>
    </ModalDialog>
  )
}

/* 4. ARTICLE READER DIALOG */
interface ArticleModalProps {
  article: JournalArticle | null
  onClose: () => void
  onOpenPlanner: () => void
}

export function ArticleModal({ article, onClose, onOpenPlanner }: ArticleModalProps) {
  if (!article) return null
  return (
    <ModalDialog
      open={Boolean(article)}
      onClose={onClose}
      title={article.title}
      subtitle={`${article.category} · ${article.date} · ${article.readTime}`}
      headerBadge="CẨM NANG VÙNG CAO"
      size="md"
    >
      <article className="mx-auto max-w-[65ch] space-y-5">
        <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl bg-forest-100">
          <img
            src={article.image}
            alt={article.title}
            fetchPriority="low"
            width={720}
            height={405}
            className="h-full w-full object-cover"
          />
        </div>

        <p className="rounded-2xl bg-forest-50/80 p-4 text-sm leading-relaxed font-medium text-forest-900">
          {article.excerpt}
        </p>

        {article.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="text-lg font-extrabold text-ink">{sec.heading}</h2>
            <p className="text-sm leading-[1.75] text-ink-muted">{sec.body}</p>
          </section>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest-900/10 pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Clock className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
            Cập nhật mùa săn mây 2026
          </span>
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenPlanner()
            }}
            className="min-h-[42px] rounded-full bg-forest-800 px-5 text-xs font-bold text-white hover:bg-forest-700"
          >
            Lập lịch trình &amp; tính chi phí ngay
          </button>
        </div>
      </article>
    </ModalDialog>
  )
}

/* 5. PHOTO LIGHTBOX DIALOG */
interface PhotoLightboxModalProps {
  photo: { url: string; caption: string } | null
  onClose: () => void
}

export function PhotoLightboxModal({ photo, onClose }: PhotoLightboxModalProps) {
  if (!photo) return null
  return (
    <ModalDialog
      open={Boolean(photo)}
      onClose={onClose}
      title={photo.caption}
      size="lg"
    >
      <div className="overflow-hidden rounded-2xl bg-forest-night">
        <img
          src={photo.url}
          alt={photo.caption}
          fetchPriority="low"
          className="max-h-[70dvh] w-full object-contain"
        />
      </div>
    </ModalDialog>
  )
}

/* 6. GUARANTEE DIALOG */
interface GuaranteeModalProps {
  open: boolean
  onClose: () => void
}

export function GuaranteeModal({ open, onClose }: GuaranteeModalProps) {
  const pledges = [
    {
      title: 'Đúng phòng, đúng ảnh, đúng view đã chọn',
      desc: 'Tất cả homestay đối tác đều được kiểm tra trực tiếp hướng mây, đệm sưởi và nước nóng trước khi đưa lên hệ thống.',
    },
    {
      title: 'Không cọc trước khi xác nhận còn chỗ thật',
      desc: 'Đội điều phối gọi xác nhận phòng trống và số ghế xe cabin trực tiếp trước khi bạn chuyển khoản.',
    },
    {
      title: 'Minh bạch 100% giá gốc niêm yết',
      desc: 'Giá hiển thị là giá trọn vẹn theo ngày bạn chọn, hoàn tiền 100% nếu nhà xe hoặc homestay không đúng cam kết.',
    },
  ]

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Cam kết dịch vụ BảnMây Travel"
      subtitle="Đi vùng cao an tâm từ bước đặt xe tới lúc mở rèm đón mây"
      headerBadge="CAM KẾT MINH BẠCH"
      size="sm"
    >
      <div className="space-y-3.5">
        {pledges.map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-3 rounded-2xl border border-forest-900/10 bg-forest-50/60 p-4"
          >
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-extrabold text-ink">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </ModalDialog>
  )
}
