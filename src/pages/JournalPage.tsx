import { useState } from 'react'
import { Backpack, Check, Compass as CompassIcon, Navigation } from 'lucide-react'
import {
  DESTINATIONS,
  type DestinationId,
  type JournalArticle,
  type QUICK_LOOKUP_TAGS,
  type TravelerReview,
} from '../data/travelData'
import { JournalSection } from '../components/JournalSection'
import { ReviewsSection } from '../components/ReviewsSection'

interface JournalPageProps {
  articles: JournalArticle[]
  reviews: TravelerReview[]
  onReadArticle: (article: JournalArticle) => void
  onQuickAction: (action: (typeof QUICK_LOOKUP_TAGS)[number]['action']) => void
  onOpenSubmitReview: () => void
  onOpenPhoto: (url: string, caption: string) => void
}

const REGION_BEARINGS: {
  id: DestinationId
  label: string
  bearing: number
  dirLabel: string
  distanceKm: string
  bestMonth: string
  image: string
}[] = [
  { id: 'taxua', label: 'Tà Xùa', bearing: 295, dirLabel: '295° Tây Bắc', distanceKm: '205 km từ Hà Nội', bestMonth: 'Tháng 10 – Tháng 4', image: '/images/exp-cafe-clouds.webp' },
  { id: 'yty', label: 'Y Tý', bearing: 318, dirLabel: '318° Tây Bắc', distanceKm: '355 km từ Hà Nội', bestMonth: 'Tháng 9 – Tháng 3', image: '/images/hero-yty.webp' },
  { id: 'mucangchai', label: 'Mù Cang Chải', bearing: 302, dirLabel: '302° Tây Bắc', distanceKm: '290 km từ Hà Nội', bestMonth: 'Tháng 9 – Tháng 12', image: '/images/exp-tea-hill.webp' },
  { id: 'hagiang', label: 'Hà Giang', bearing: 355, dirLabel: '355° Chính Bắc', distanceKm: '300 km từ Hà Nội', bestMonth: 'Quanh năm (đẹp nhất T10–T3)', image: '/images/hero-hagiang.webp' },
]

const PACKING_ITEMS = [
  { id: 'thermal', label: 'Áo giữ nhiệt + áo gió chống sương ẩm (nhiệt độ đêm 8–12°C)' },
  { id: 'shoes', label: 'Giày thể thao hoặc giày trekking đế bám chống trơn dốc' },
  { id: 'gloves', label: 'Găng tay giữ ấm cảm ứng + khăn ống che gió khi chạy đèo' },
  { id: 'powerbank', label: 'Pin sạc dự phòng 10.000mAh+ (trời lạnh làm điện thoại tụt pin nhanh)' },
  { id: 'docs', label: 'CCCD bản cứng / VNeID + bằng lái xe A1 nếu thuê xe máy' },
  { id: 'cash', label: 'Một ít tiền mặt lẻ cho chợ phiên, gửi xe và quán trà bản địa' },
]

export function JournalPage({
  articles,
  reviews,
  onReadArticle,
  onQuickAction,
  onOpenSubmitReview,
  onOpenPhoto,
}: JournalPageProps) {
  const [selectedBearing, setSelectedBearing] = useState(REGION_BEARINGS[0])
  const [checkedGear, setCheckedGear] = useState<string[]>(['thermal', 'shoes', 'docs'])

  const toggleGear = (id: string) => {
    setCheckedGear((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const readyPct = Math.round((checkedGear.length / PACKING_ITEMS.length) * 100)

  return (
    <div className="min-h-dvh bg-[#fbf8f2] text-ink">
      {/* Magazine Editorial Masthead + Photographic Liquid Glass Bearing Card */}
      <section className="border-b border-forest-900/10 bg-gradient-to-b from-[#f3ede2] via-[#fbf8f2] to-[#fbf8f2] pt-[100px] pb-12">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.08fr_1fr]">
            <div>
              <span className="bm-glass-warm inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] font-bold tracking-[0.18em] text-forest-800 uppercase">
                <CompassIcon className="h-3.5 w-3.5 text-sunset-600" aria-hidden="true" />
                <span>TẠP CHÍ &amp; CẨM NANG VÙNG CAO</span>
              </span>
              <h1 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-5xl">
                Kinh nghiệm săn mây &amp; <span className="text-forest-700">hành trang bản địa.</span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                Chọn phương vị 4 cung đường vùng cao để xem hướng la bàn, khoảng cách thực tế từ Hà Nội và đánh dấu checklist hành lý trước giờ lên xe cabin.
              </p>

              {/* Compass Bearing Selector */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {REGION_BEARINGS.map((b) => {
                  const active = b.id === selectedBearing.id
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBearing(b)}
                      aria-pressed={active}
                      className={`bm-spring-btn rounded-2xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                          : 'border-forest-900/12 bg-white text-ink hover:bg-forest-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-extrabold">
                        <Navigation
                          className={`h-3.5 w-3.5 ${active ? 'text-sunrise' : 'text-sunset-600'}`}
                          aria-hidden="true"
                        />
                        <span>{b.label}</span>
                      </div>
                      <div
                        className={`tabular-nums mt-1 font-mono text-[11px] ${
                          active ? 'text-forest-200' : 'text-ink-muted'
                        }`}
                      >
                        {b.dirLabel}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right: Editorial Photography + Precision Liquid Glass Bearing HUD */}
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[28px] border border-white/80 bg-forest-night shadow-[0_22px_54px_rgba(45,38,24,0.16)]">
              <img
                src={selectedBearing.image}
                alt={selectedBearing.label}
                width={960}
                height={716}
                className="h-full w-full object-cover transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-night/88 via-forest-night/20 to-transparent"
              />

              {/* Floating Liquid Glass Precision Compass Dial */}
              <div className="bm-glass-dark bm-liquid-sheen absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-2xl p-4 text-white">
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-bold tracking-wider text-sunrise uppercase">
                    {DESTINATIONS.find((d) => d.id === selectedBearing.id)?.coords}
                  </div>
                  <div className="mt-0.5 text-lg font-extrabold text-white">
                    {selectedBearing.label} · {selectedBearing.distanceKm}
                  </div>
                  <div className="mt-0.5 text-xs text-forest-100/85">
                    Mùa đẹp nhất: {selectedBearing.bestMonth}
                  </div>
                </div>

                {/* Sleek Precision SVG Compass Rose rotating to selected bearing */}
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/25 bg-forest-night/55">
                  <svg
                    viewBox="0 0 64 64"
                    className="h-14 w-14"
                    aria-hidden="true"
                  >
                    <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
                    <text x="32" y="12" textAnchor="middle" fill="#f8c663" fontSize="7" fontWeight="700">B</text>
                    <g
                      style={{
                        transform: `rotate(${selectedBearing.bearing}deg)`,
                        transformOrigin: '32px 32px',
                        transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <polygon points="32,12 36,32 28,32" fill="#f97316" />
                      <polygon points="32,52 36,32 28,32" fill="#faf6ef" opacity="0.85" />
                      <circle cx="32" cy="32" r="3" fill="#f8c663" />
                    </g>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Packing Checklist Card */}
          <div className="bm-glass-light mt-10 rounded-[26px] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                  <Backpack className="h-5 w-5 text-sunset-600" aria-hidden="true" />
                  <span>Checklist hành trang săn mây vùng cao</span>
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Tích từng món đồ đã chuẩn bị để đảm bảo chuyến đi ấm áp và an toàn.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-32 overflow-hidden rounded-full bg-forest-100">
                  <div
                    style={{ width: `${readyPct}%` }}
                    className="h-full rounded-full bg-forest-700 transition-all duration-300"
                  />
                </div>
                <span className="tabular-nums font-mono text-sm font-black text-forest-800">
                  Sẵn sàng {readyPct}%
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {PACKING_ITEMS.map((item) => {
                const checked = checkedGear.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleGear(item.id)}
                    aria-pressed={checked}
                    className={`bm-spring-btn flex items-start gap-3 rounded-2xl border p-3.5 text-left text-xs transition-colors sm:text-sm ${
                      checked
                        ? 'border-forest-600/35 bg-forest-50/85 text-forest-900'
                        : 'border-forest-900/10 bg-white/80 text-ink hover:bg-forest-50/40'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        checked
                          ? 'border-forest-700 bg-forest-700 text-white'
                          : 'border-forest-900/25 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    <span className={checked ? 'line-through opacity-75' : 'font-medium'}>
                      {item.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Journal + Community Reviews */}
      <JournalSection
        articles={articles}
        onReadArticle={onReadArticle}
        onQuickAction={onQuickAction}
      />

      <div className="border-t border-forest-900/8 bg-cloud pb-14">
        <ReviewsSection
          reviews={reviews}
          onOpenSubmitReview={onOpenSubmitReview}
          onOpenPhoto={onOpenPhoto}
        />
      </div>
    </div>
  )
}
