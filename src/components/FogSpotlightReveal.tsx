import { useEffect, useRef, useState } from 'react'
import { CloudFog, Compass, Eye, Sparkles, Sun } from 'lucide-react'
import { DESTINATIONS, type DestinationId } from '../data/travelData'

interface FogSpotlightRevealProps {
  activeDestinationId: DestinationId
  onOpenWeather: () => void
  onOpenCloudMap: () => void
}

const REVEAL_SCENES: {
  id: DestinationId
  label: string
  image: string
  goldenHour: string
  altitude: string
  secretNote: string
  spots: { label: string; x: string; y: string }[]
}[] = [
  {
    id: 'taxua',
    label: 'Tà Xùa · Bình minh Đỉnh Gió',
    image: '/images/hero-taxua.jpg',
    goldenHour: '05:45 – 07:15',
    altitude: '2.865 m',
    secretNote: 'Khi nắng hắt ngang sườn Háng Đồng, tầng mây trắng chuyển sắc mật ong trong 25 phút đầu.',
    spots: [
      { label: 'Sống Lưng Khủng Long · 96% mây', x: '24%', y: '38%' },
      { label: 'Thung lũng Háng Đồng', x: '64%', y: '56%' },
      { label: 'Đỉnh Gió đón nắng đầu tiên', x: '76%', y: '28%' },
    ],
  },
  {
    id: 'yty',
    label: 'Y Tý · Bản Trình Tường',
    image: '/images/hero-yty.jpg',
    goldenHour: '06:00 – 08:00',
    altitude: '2.000 m',
    secretNote: 'Mây cuộn sát hiên nhà trình tường đất nện của người Hà Nhì ngay khi mặt trời vừa ló.',
    spots: [
      { label: 'Ngải Thầu Thượng · 2.300 m', x: '30%', y: '32%' },
      { label: 'Bản Lao Chải cổ kính', x: '58%', y: '62%' },
      { label: 'Rừng nguyên sinh Dền Sáng', x: '78%', y: '40%' },
    ],
  },
  {
    id: 'mucangchai',
    label: 'Mù Cang Chải · Thung lũng Lìm Mông',
    image: '/images/hero-mucangchai.jpg',
    goldenHour: '15:45 – 17:15',
    altitude: '1.400 m',
    secretNote: 'Nắng chiều xiên qua từng nếp ruộng bậc thang tạo độ tương phản vàng rực cực điện ảnh.',
    spots: [
      { label: 'Đồi Mâm Xôi La Pán Tẩn', x: '28%', y: '48%' },
      { label: 'Điểm bay dù lượn Khau Phạ', x: '68%', y: '26%' },
      { label: 'Bản Lìm Mông dưới thung lũng', x: '55%', y: '68%' },
    ],
  },
  {
    id: 'hagiang',
    label: 'Hà Giang · Đèo Mã Pí Lèng',
    image: '/images/hero-hagiang.jpg',
    goldenHour: '07:30 – 10:30',
    altitude: '1.500 m',
    secretNote: 'Ánh nắng chiếu thẳng xuống hẻm vực Tu Sản làm dòng Nho Quế hiện sắc xanh ngọc bích rõ nhất.',
    spots: [
      { label: 'Hẻm vực Tu Sản sâu 800 m', x: '32%', y: '60%' },
      { label: 'Con đường Hạnh Phúc', x: '66%', y: '34%' },
      { label: 'Dòng sông Nho Quế xanh ngọc', x: '52%', y: '72%' },
    ],
  },
]

/**
 * Interactive Fog-Clearing Spotlight Reveal following modern-web-guidance (interactive-content-reveal):
 * - Uses registered CSS @property (--bm-spot-inner / --bm-spot-outer) + radial-gradient mask-image
 * - Tracks pointer coordinates via ResizeObserver-cached bounding rect
 * - MANDATORY accessibility guarantee: underlying content & all labels stay legible and reachable
 *   even without pointer hover, plus an explicit keyboard toggle to clear/restore the morning mist.
 */
export function FogSpotlightReveal({
  activeDestinationId,
  onOpenWeather,
  onOpenCloudMap,
}: FogSpotlightRevealProps) {
  const [selectedId, setSelectedId] = useState<DestinationId>(activeDestinationId)
  const [fogCleared, setFogCleared] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)

  const scene = REVEAL_SCENES.find((s) => s.id === selectedId) ?? REVEAL_SCENES[0]
  const dest = DESTINATIONS.find((d) => d.id === selectedId) ?? DESTINATIONS[0]

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    rectRef.current = el.getBoundingClientRect()
    const ro = new ResizeObserver(() => {
      rectRef.current = el.getBoundingClientRect()
    })
    ro.observe(el)
    const onScroll = () => {
      rectRef.current = el.getBoundingClientRect()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current
    if (!el) return
    const rect = rectRef.current ?? el.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
    el.style.setProperty('--mouse-x', `${x.toFixed(1)}%`)
    el.style.setProperty('--mouse-y', `${y.toFixed(1)}%`)
  }

  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-10">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="lg:max-w-[620px]">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">
            Vén sương sớm săn bình minh
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-[15px]">
            Rê chuột hoặc chạm lướt trên khung ảnh để xua tan lớp sương mù buổi sớm và soi rõ các tọa độ giờ vàng ẩn bên dưới.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {REVEAL_SCENES.map((s) => {
            const active = s.id === selectedId
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                aria-pressed={active}
                className={`bm-spring-btn min-h-[38px] rounded-full px-3.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-forest-800 text-white'
                    : 'border border-forest-900/12 bg-white text-ink hover:bg-forest-50'
                }`}
              >
                {s.label.split(' · ')[0]}
              </button>
            )
          })}
        </div>
      </div>

      {/* Interactive Pointer-Spotlight Stage */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        data-cleared={fogCleared}
        className="bm-spotlight-container relative mt-6 overflow-hidden rounded-[28px] border border-forest-900/12 bg-forest-night shadow-[0_22px_54px_rgba(16,42,30,0.16)]"
      >
        {/* Base Layer: Cool misty early-morning desaturated vista (still fully visible & legible!) */}
        <div className="relative aspect-[16/9] min-h-[340px] w-full sm:aspect-[21/9]">
          <img
            src={scene.image}
            alt={`Khung cảnh sương sớm ${scene.label}`}
            loading="lazy"
            width={1376}
            height={768}
            className="h-full w-full object-cover brightness-[0.72] contrast-[0.9] saturate-[0.35]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-night/80 via-slate-900/25 to-slate-200/20"
          />

          {/* Interactive Revealed Layer: Vivid Golden-Hour Sunrise uncovered by CSS radial-gradient mask */}
          <div
            aria-hidden="true"
            className="bm-spotlight-reveal pointer-events-none absolute inset-0"
          >
            <img
              src={scene.image}
              alt=""
              loading="lazy"
              width={1376}
              height={768}
              className="h-full w-full object-cover brightness-[1.06] contrast-[1.08] saturate-[1.28]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 65% 55% at 50% 45%, rgba(248, 198, 99, 0.14), rgba(10, 32, 23, 0.35) 100%)',
              }}
            />
            {/* Vivid Golden-Hour Spot Callouts Glowing Under Spotlight */}
            {scene.spots.map((sp) => (
              <div
                key={sp.label}
                style={{ left: sp.x, top: sp.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-sunrise bg-forest-night/85 px-3 py-1.5 text-xs font-extrabold whitespace-nowrap text-sunrise shadow-lg"
              >
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-sunset-500" />
                {sp.label}
              </div>
            ))}
          </div>

          {/* Always-Accessible Overlay Controls & Readable Information (never gated on hover) */}
          <div className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-forest-night/65 px-3.5 py-1.5 font-mono text-[11px] font-bold text-white backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
              <span>{fogCleared ? 'ĐANG HIỆN TRỌN BÌNH MINH' : 'RÊ CHUỘT ĐỂ SOI XUYÊN SƯƠNG MÙ'}</span>
            </span>

            <button
              type="button"
              onClick={() => setFogCleared((v) => !v)}
              aria-pressed={fogCleared}
              className="bm-spring-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/25 bg-white/90 px-4 text-xs font-extrabold text-forest-900 shadow-sm backdrop-blur-md hover:bg-white"
            >
              {fogCleared ? (
                <>
                  <CloudFog className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                  <span>Phủ sương lại</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-sunset-600" aria-hidden="true" />
                  <span>Vén hết sương</span>
                </>
              )}
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-between gap-3 bg-gradient-to-t from-forest-night/92 via-forest-night/65 to-transparent p-4 text-white sm:flex-row sm:items-end sm:p-6">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sunrise">
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>{scene.label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-mono">Giờ vàng {scene.goldenHour}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-mono">{scene.altitude}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-forest-100/90 sm:text-sm">
                {scene.secretNote}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenWeather}
                className="min-h-[40px] rounded-full border border-white/25 bg-white/12 px-4 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/22"
              >
                Mây {dest.cloudIndex}% hôm nay
              </button>
              <button
                type="button"
                onClick={onOpenCloudMap}
                className="bm-cta-sheen inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-sunset-500 px-4 text-xs font-extrabold text-white hover:bg-sunset-600"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mở bản đồ mây</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
