import { useRef } from 'react'
import { ChevronLeft, ChevronRight, MessageSquarePlus, Star } from 'lucide-react'
import type { TravelerReview } from '../data/travelData'

interface ReviewsSectionProps {
  reviews: TravelerReview[]
  onOpenSubmitReview: () => void
  onOpenPhoto: (url: string, caption: string) => void
}

export function ReviewsSection({
  reviews,
  onOpenSubmitReview,
  onOpenPhoto,
}: ReviewsSectionProps) {
  const railRef = useRef<HTMLDivElement>(null)

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 390, behavior: 'smooth' })
  }

  return (
    <section
      id="reviews"
      className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-10"
    >
      {/* Header matching taxuabooking.com */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">
            Mọi người nói gì về BảnMây
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-[15px]">
            Trải nghiệm thực tế và ảnh săn mây của du khách đã đi qua BảnMây — minh bạch, ai cũng xem được.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSubmitReview}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full bg-sunset-500 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-sunset-600"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>Gửi góp ý</span>
          </button>

          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Xem đánh giá trước"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/12 bg-white text-ink transition-colors hover:bg-forest-50"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Xem đánh giá tiếp theo"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/12 bg-white text-ink transition-colors hover:bg-forest-50"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Review Cards */}
      <div
        ref={railRef}
        className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3"
      >
        {reviews.map((rev) => (
          <article
            key={rev.id}
            className="flex w-[min(86vw,368px)] shrink-0 snap-start flex-col rounded-[24px] border border-forest-900/8 bg-white p-5 shadow-[0_8px_28px_rgba(16,42,30,0.05)] lg:w-[calc((100%-40px)/3)]"
          >
            {/* Author Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: rev.avatarBg }}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white"
                >
                  {rev.avatarInitials}
                </div>
                <div>
                  <div className="text-sm font-extrabold text-ink">{rev.author}</div>
                  <div className="tabular-nums text-xs text-ink-muted">{rev.date}</div>
                </div>
              </div>
              <span className="rounded-full bg-forest-50 px-2.5 py-1 text-[11px] font-bold text-forest-700">
                {rev.tag}
              </span>
            </div>

            {/* Stars Row */}
            <div className="mt-3.5 flex items-center gap-2">
              <div className="flex items-center gap-0.5" aria-label={`${rev.rating} trên 5 sao`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < rev.rating
                        ? 'fill-sunset-500 text-sunset-500'
                        : 'text-forest-200'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-ink-muted">{rev.ratingLabel}</span>
            </div>

            {/* Review Body */}
            <p className="mt-3 text-sm leading-relaxed text-ink">{rev.content}</p>

            {/* 4 Clickable Photo Thumbnails */}
            {rev.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-2">
                {rev.photos.slice(0, 4).map((photo, idx) => (
                  <button
                    key={`${rev.id}-p-${idx}`}
                    type="button"
                    onClick={() => onOpenPhoto(photo, `Ảnh chuyến đi của ${rev.author}`)}
                    className="group aspect-square overflow-hidden rounded-xl bg-forest-100"
                    aria-label={`Phóng to ảnh ${idx + 1} của ${rev.author}`}
                  >
                    <img
                      src={photo}
                      alt={`Ảnh trải nghiệm của ${rev.author}`}
                      loading="lazy"
                      width={120}
                      height={120}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Official Host Reply Bubble (soft forest-50 tint from taxuabooking.com) */}
            {rev.hostReply && (
              <div className="mt-4 rounded-2xl bg-forest-50/90 p-3.5 text-xs leading-relaxed text-forest-900">
                <strong className="text-forest-800">BảnMây Travel:</strong> {rev.hostReply}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
