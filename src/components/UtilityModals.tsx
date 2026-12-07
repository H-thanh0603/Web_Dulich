import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Heart,
  PackageSearch,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react'
import {
  DESTINATIONS,
  formatVnd,
  type BookingRecord,
  type DestinationId,
  type JournalArticle,
  type TravelerReview,
  type TravelListing,
} from '../data/travelData'
import { ModalDialog } from './ModalDialog'

/* 1. ORDER LOOKUP DIALOG */
interface OrderLookupModalProps {
  open: boolean
  onClose: () => void
  bookings: BookingRecord[]
  initialQuery?: string
}

export function OrderLookupModal({
  open,
  onClose,
  bookings,
  initialQuery = '',
}: OrderLookupModalProps) {
  const [query, setQuery] = useState(initialQuery)
  const cleanQuery = query.trim().toLowerCase()

  const matches = bookings.filter(
    (b) =>
      !cleanQuery ||
      b.code.toLowerCase().includes(cleanQuery) ||
      b.phone.replace(/\s+/g, '').includes(cleanQuery) ||
      b.customerName.toLowerCase().includes(cleanQuery),
  )

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Tra cứu đơn đặt dịch vụ"
      subtitle="Nhập mã đơn BM-... hoặc số điện thoại để xem trạng thái giữ chỗ trực tiếp"
      headerBadge="TRA CỨU ĐƠN HÀNG"
      size="md"
    >
      <div className="mb-4 flex gap-2">
        <label htmlFor="lookup-input" className="sr-only">
          Mã đơn hoặc số điện thoại
        </label>
        <input
          id="lookup-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập mã BM-2026-1024 hoặc SĐT..."
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className="min-h-[46px] flex-1 rounded-xl border border-forest-900/18 bg-cloud px-4 text-sm font-semibold"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="min-h-[46px] rounded-xl border border-forest-900/12 px-4 text-xs font-bold text-ink-muted hover:bg-cloud"
          >
            Xóa lọc
          </button>
        )}
      </div>

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest-900/15 bg-cloud/60 p-8 text-center">
          <PackageSearch className="mx-auto h-8 w-8 text-forest-500" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-ink">Không tìm thấy đơn phù hợp</p>
          <p className="mt-1 text-xs text-ink-muted">
            Thử mã mẫu <strong className="font-mono text-forest-800">BM-2026-1024</strong> hoặc đặt mới một dịch vụ trên trang.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {matches.map((order) => {
            const stepIndex =
              order.status === 'Đã xác nhận' ? 2 : order.status === 'Đang giữ chỗ' ? 1 : 0
            return (
              <div
                key={order.code}
                className="rounded-2xl border border-forest-900/10 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-900/8 pb-3">
                  <div>
                    <span className="tabular-nums font-mono text-sm font-black text-forest-800">
                      {order.code}
                    </span>
                    <span className="ml-2 text-xs text-ink-muted">{order.createdAt}</span>
                  </div>
                  <span className="rounded-full bg-forest-100 px-3 py-0.5 text-xs font-bold text-forest-800">
                    {order.status}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  <div>
                    <div className="font-bold text-ink">{order.serviceTitle}</div>
                    <div className="text-ink-muted">{order.packageName}</div>
                  </div>
                  <div className="sm:text-right">
                    <div className="tabular-nums font-mono text-base font-extrabold text-sunset-600">
                      {formatVnd(order.totalPrice)}
                    </div>
                    <div className="tabular-nums text-ink-muted">
                      {order.checkIn} → {order.checkOut} · {order.guests} khách
                    </div>
                  </div>
                </div>

                {/* 3-step Progress */}
                <ol className="mt-4 grid grid-cols-3 gap-2 border-t border-forest-900/8 pt-3 text-[11px]">
                  {['Đã tiếp nhận', 'Đang giữ chỗ', 'Đã xác nhận'].map((label, idx) => (
                    <li
                      key={label}
                      className={`flex items-center gap-1.5 font-semibold ${
                        idx <= stepIndex ? 'text-forest-800' : 'text-ink-muted/60'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          idx <= stepIndex ? 'text-forest-600' : 'text-forest-200'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
        </div>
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
  onSubmitReview: (review: TravelerReview) => void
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (author.trim().length < 2 || content.trim().length < 15) {
      setError('Vui lòng nhập tên của bạn và nội dung chia sẻ tối thiểu 15 ký tự.')
      return
    }
    const initials = author
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
    const now = new Date()
    const date = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
    const destName = DESTINATIONS.find((d) => d.id === destination)?.name ?? 'Tà Xùa'

    onSubmitReview({
      id: `rev-${Date.now()}`,
      author: author.trim(),
      avatarInitials: initials || 'BM',
      avatarBg: '#226e4b',
      date,
      tag: `${destName} · Trải nghiệm mới`,
      rating,
      ratingLabel: rating === 5 ? 'Tuyệt vời' : rating === 4 ? 'Rất tốt' : 'Hài lòng',
      destination,
      content: content.trim(),
      photos: ['/images/hero-taxua.webp', '/images/exp-cafe-clouds.webp'],
      hostReply:
        'Cảm ơn bạn đã dành thời gian chia sẻ cảm nhận thực tế cùng cộng đồng BảnMây Travel!',
    })
    setAuthor('')
    setContent('')
    setRating(5)
    setError('')
    onClose()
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
            id="rev-author"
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
          type="submit"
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
