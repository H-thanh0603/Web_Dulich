import { useMemo, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { ArrowUpDown, Heart } from 'lucide-react'
import {
  DESTINATIONS,
  formatVnd,
  type DestinationId,
  type TravelListing,
} from '../data/travelData'

interface ListingsSectionProps {
  listings: TravelListing[]
  availability: Record<string, number> | null
  activeCategory: 'all' | TravelListing['category']
  onCategoryChange: (cat: 'all' | TravelListing['category']) => void
  activeDestinationFilter: 'all' | DestinationId
  onDestinationFilterChange: (dest: 'all' | DestinationId) => void
  savedIds: string[]
  onToggleSave: (id: string) => void
  onSelectListing: (listing: TravelListing) => void
  nights: number
}

const FILTER_TABS: { id: 'all' | TravelListing['category']; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'homestay', label: 'Homestay' },
  { id: 'combo', label: 'Combo' },
  { id: 'motorbike', label: 'Thuê xe máy' },
  { id: 'tour', label: 'Tour bản địa' },
]

function runGridViewTransition(update: () => void) {
  const doc = document as Document & {
    startViewTransition?: (
      cb: (() => void) | { update: () => void; types?: string[] },
    ) => unknown
  }
  if (typeof doc.startViewTransition === 'function') {
    try {
      doc.startViewTransition({
        update: () => flushSync(update),
        types: ['grid-shuffle'],
      })
      return
    } catch {
      // Fallback for older View Transition implementations without `types` object arg
      doc.startViewTransition(() => flushSync(update))
      return
    }
  }
  update()
}

export function ListingsSection({
  listings,
  availability,
  activeCategory,
  onCategoryChange,
  activeDestinationFilter,
  onDestinationFilterChange,
  savedIds,
  onToggleSave,
  onSelectListing,
  nights,
}: ListingsSectionProps) {
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'rating'>('featured')

  const filtered = useMemo(() => {
    const base = listings.filter((item) => {
      const catOk = activeCategory === 'all' || item.category === activeCategory
      const destOk =
        activeDestinationFilter === 'all' || item.destination === activeDestinationFilter
      return catOk && destOk
    })

    if (sortBy === 'price-asc') {
      return [...base].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'rating') {
      return [...base].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    }
    return base
  }, [listings, activeCategory, activeDestinationFilter, sortBy])

  return (
    <section
      id="listings"
      className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-10"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="lg:max-w-[540px]">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">
            Homestay &amp; dịch vụ nổi bật
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-[15px]">
            Chọn danh mục hoặc vùng cao để lọc nhanh; bấm trực tiếp vào từng thẻ để xem phòng trống và đặt.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label="Lọc theo danh mục dịch vụ"
          className="flex shrink-0 flex-wrap items-center gap-1.5"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => runGridViewTransition(() => onCategoryChange(tab.id))}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
                  active
                    ? 'bg-forest-800 text-white'
                    : 'bg-white text-ink ring-1 ring-black/8 hover:bg-forest-50'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Secondary Sub-filter Bar: Regions + Sort */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => runGridViewTransition(() => onDestinationFilterChange('all'))}
            aria-pressed={activeDestinationFilter === 'all'}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              activeDestinationFilter === 'all'
                ? 'bg-forest-50 text-forest-800'
                : 'text-ink-muted hover:bg-white hover:text-ink'
            }`}
          >
            Tất cả vùng ({listings.length})
          </button>
          {DESTINATIONS.map((dest) => {
            const active = activeDestinationFilter === dest.id
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => runGridViewTransition(() => onDestinationFilterChange(dest.id))}
                aria-pressed={active}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-forest-50 text-forest-800'
                    : 'text-ink-muted hover:bg-white hover:text-ink'
                }`}
              >
                {dest.name}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
          <ArrowUpDown className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
          <label htmlFor="bm-sort" className="sr-only">
            Sắp xếp dịch vụ
          </label>
          <select
            id="bm-sort"
            value={sortBy}
            onChange={(e) =>
              runGridViewTransition(() =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'rating'),
              )
            }
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-black/8"
          >
            <option value="featured">Đề xuất nổi bật</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="rating">Đánh giá cao nhất</option>
          </select>
        </div>
      </div>

      {/* Cards Grid — airy, whole-card clickable */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-forest-900/15 bg-white p-10 text-center">
          <p className="text-base font-bold text-ink">
            Chưa có dịch vụ nào khớp bộ lọc hiện tại
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Thử chọn lại &ldquo;Tất cả vùng&rdquo; hoặc danh mục khác để xem toàn bộ homestay &amp; combo.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('all')
              onDestinationFilterChange('all')
            }}
            className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-forest-800 px-5 text-sm font-semibold text-white hover:bg-forest-700"
          >
            Xem tất cả dịch vụ
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id)
            return (
              <div
                key={item.id}
                className="bm-listing-card-vt h-full"
                style={{ viewTransitionName: `bm-card-${item.id}` } as CSSProperties}
              >
                <article
                  onClick={() => onSelectListing(item)}
                  className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/6 transition-shadow duration-200 hover:shadow-[0_12px_30px_rgba(18,58,42,0.09)]"
                >
                  {/* Clean 4:3 Image Header */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-forest-50">
                    <img
                      src={item.image}
                      alt={`${item.title} tại ${item.location}`}
                      loading="lazy"
                      width={640}
                      height={480}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />

                    {/* Minimal Top-left Category + Highlight Pills */}
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-ink shadow-xs">
                        {item.categoryLabel}
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-sunset-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    {/* Subtle Wishlist Heart — quiet until hovered or saved */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleSave(item.id)
                      }}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Bỏ lưu ${item.title}` : `Lưu ${item.title}`}
                      className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-xs transition-opacity hover:bg-white ${
                        isSaved ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isSaved ? 'fill-sunset-500 text-sunset-500' : 'text-ink-muted'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Clean Card Body — breathing room, zero button clutter */}
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-[15.5px] leading-snug font-bold text-ink">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelectListing(item)
                        }}
                        className="text-left transition-colors group-hover:text-forest-700"
                      >
                        {item.title}
                      </button>
                    </h3>

                    <p className="mt-0.5 truncate text-xs text-ink-muted">{item.location}</p>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {item.description}
                    </p>

                    {availability?.[item.id] !== undefined && (
                      <p className="mt-2 text-xs font-semibold text-ink-muted">
                        {availability[item.id] === 0 ? 'Hết chỗ vào ngày đã chọn' : `Còn ${availability[item.id]} chỗ vào ngày đã chọn`}
                      </p>
                    )}

                    {/* Clean Price Line */}
                    <div className="mt-auto pt-3.5">
                      <div className="tabular-nums flex flex-wrap items-baseline gap-1.5">
                        {item.originalPrice && (
                          <span className="text-xs text-ink-muted/70 line-through">
                            {formatVnd(item.originalPrice)}
                          </span>
                        )}
                        <span className="text-[17px] font-extrabold text-forest-700">
                          {formatVnd(item.price)}
                        </span>
                        <span className="text-xs font-normal text-ink-muted">{item.unit}</span>
                      </div>
                      {nights > 1 && item.category === 'homestay' && (
                        <div className="tabular-nums mt-0.5 text-[11px] font-medium text-forest-700">
                          ~{formatVnd(item.price * nights)} / {nights} đêm
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            )
          })}
        </div>
      )}

      {/* Reset / View All Centered Pill */}
      {(activeCategory !== 'all' || activeDestinationFilter !== 'all') && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => {
              onCategoryChange('all')
              onDestinationFilterChange('all')
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-forest-700/30 bg-white px-7 text-sm font-bold text-forest-800 transition-colors hover:bg-forest-50"
          >
            Xem tất cả {listings.length} dịch vụ
          </button>
        </div>
      )}
    </section>
  )
}
