import { useState } from 'react'
import { BedDouble, CheckCircle2, Moon, ShieldCheck, Sparkles, Sunrise, Wifi } from 'lucide-react'
import {
  PICKUP_FARES,
  formatVnd,
  type DestinationInfo,
  type PickupFare,
} from '../data/travelData'
import { NightCabinShowcase } from '../components/NightCabinShowcase'

interface CabinPageProps {
  destination: DestinationInfo
  selectedCity: string
  onSelectCity: (city: string) => void
  onBookCabinPod: (opts: {
    fare: PickupFare
    pods: string[]
    deck: 'lower' | 'upper'
    isCouplePod: boolean
  }) => void
  onNavigate: (route: string) => void
}

const OCCUPIED_PODS = new Set(['A2', 'A5', 'A6', 'B3', 'B4', 'B8'])

const CABIN_HOTSPOTS = [
  {
    id: 'curtain',
    label: 'Rèm kéo riêng tư 100%',
    detail: 'Vải dày cản sáng và cách âm nhẹ giúp ngủ sâu trọn 7 tiếng đường đèo.',
    x: '24%',
    y: '34%',
  },
  {
    id: 'bed',
    label: 'Giường da 90 × 185 cm',
    detail: 'Ngả phẳng 175°, chăn lông vũ ấm và gối nâng cổ êm ái cho người cao 1m8+.',
    x: '50%',
    y: '66%',
  },
  {
    id: 'light',
    label: 'Đèn đọc sách & cổng USB-C',
    detail: 'Ánh sáng vàng dịu không chói mắt kèm sạc nhanh 20W và Wifi suốt tuyến.',
    x: '68%',
    y: '36%',
  },
  {
    id: 'window',
    label: 'Cửa kính ngắm sao & bình minh',
    detail: 'Kính toàn cảnh 2 lớp chống đọng sương — mở rèm lúc 5h sáng thấy ngay mây núi.',
    x: '82%',
    y: '54%',
  },
]

export function CabinPage({
  destination,
  selectedCity,
  onSelectCity,
  onBookCabinPod,
  onNavigate,
}: CabinPageProps) {
  const [activeDeck, setActiveDeck] = useState<'lower' | 'upper'>('lower')
  const [timeMode, setTimeMode] = useState<'night' | 'dawn'>('night')
  const [activeHotspot, setActiveHotspot] = useState(CABIN_HOTSPOTS[1])
  const [selectedPods, setSelectedPods] = useState<string[]>(['A3'])

  const fare = PICKUP_FARES.find((f) => f.city === selectedCity) ?? PICKUP_FARES[0]

  const lowerPods = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']
  const upperPods = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10']
  const visiblePods = activeDeck === 'lower' ? lowerPods : upperPods

  const togglePod = (pod: string) => {
    if (OCCUPIED_PODS.has(pod)) return
    setSelectedPods((prev) =>
      prev.includes(pod) ? (prev.length > 1 ? prev.filter((p) => p !== pod) : prev) : [...prev, pod],
    )
  }

  const totalRoundTrip = fare.roundTripK * 1000 * selectedPods.length

  return (
    <div className="min-h-dvh bg-[#06140f] pb-16 text-white">
      {/* Dedicated Midnight Pine & Liquid Glass Cabin Interior Showcase */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#081d15] via-[#0a2319] to-[#06140f] pt-[98px] pb-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 50% at 22% 20%, rgba(249, 115, 22, 0.16), transparent 65%), radial-gradient(ellipse 55% 45% at 82% 32%, rgba(50, 138, 95, 0.22), transparent 65%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="bm-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] font-bold tracking-[0.18em] text-sunrise uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CUNG ĐIỆN DI ĐỘNG 20 PHÒNG · TUYẾN ĐÊM</span>
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Xe Cabin Đêm <span className="text-sunrise">Đi {destination.name}</span>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-forest-200/90 sm:text-base">
                Chạm vào từng điểm trên ảnh khoang cabin thực tế để xem chi tiết tiện nghi, sau đó chọn thẳng số giường Tầng 1 hoặc Tầng 2 bạn thích.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setTimeMode((t) => (t === 'night' ? 'dawn' : 'night'))}
              className="bm-glass-pill bm-spring-btn inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-xs font-bold text-white"
            >
              {timeMode === 'night' ? (
                <>
                  <Sunrise className="h-4 w-4 text-sunrise" aria-hidden="true" />
                  <span>Xem ánh sáng Bình minh</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-forest-200" aria-hidden="true" />
                  <span>Xem không gian Chạy đêm</span>
                </>
              )}
            </button>
          </div>

          {/* Asymmetric Split: Left Full-Bleed Cabin Photo + Liquid Glass Hotspots | Right Seat Picker */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
            {/* Left: Interactive Photographic Cabin Stage */}
            <div className="flex flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[#081a13] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              <div className="relative aspect-[16/11] w-full flex-1 overflow-hidden">
                <img
                  src="/images/exp-night-cabin.webp"
                  alt="Nội thất khoang xe cabin giường nằm VIP đi vùng cao"
                  width={960}
                  height={716}
                  className={`h-full w-full object-cover transition-[filter,transform] duration-500 ${
                    timeMode === 'dawn'
                      ? 'brightness-110 contrast-105 saturate-115'
                      : 'brightness-90 contrast-110'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06140f]/88 via-transparent to-[#06140f]/35"
                />

                {/* Top Liquid Glass Status Badge */}
                <div className="bm-glass-dark absolute top-4 left-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold text-white">
                  <Wifi className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                  <span>Chạm các điểm sáng để soi tiện nghi khoang</span>
                </div>

                {/* Clickable Glowing Hotspots */}
                {CABIN_HOTSPOTS.map((spot) => {
                  const active = spot.id === activeHotspot.id
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveHotspot(spot)}
                      style={{ left: spot.x, top: spot.y }}
                      aria-label={spot.label}
                      aria-pressed={active}
                      className={`bm-spring-btn absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1 text-[11px] font-extrabold whitespace-nowrap transition-colors ${
                        active
                          ? 'z-20 border-white bg-sunset-500 text-white shadow-[0_0_24px_rgba(249,115,22,0.7)]'
                          : 'bm-glass-pill text-white hover:border-sunrise'
                      }`}
                    >
                      <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-sunrise" />
                      {spot.label.split(' ')[0]} {spot.label.split(' ')[1]}
                    </button>
                  )
                })}

                {/* Bottom Floating Liquid Glass Hotspot Inspector */}
                <div className="bm-glass-dark bm-liquid-sheen absolute inset-x-4 bottom-4 rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-extrabold text-sunrise">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{activeHotspot.label}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-forest-100/90">
                        {activeHotspot.detail}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Spec Strip */}
              <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-white/4 text-center text-xs">
                <div className="p-3.5">
                  <div className="text-forest-200/80">Giường rộng</div>
                  <div className="tabular-nums mt-0.5 font-mono text-sm font-extrabold text-white">
                    90 × 185 cm
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-forest-200/80">Tiện ích khoang</div>
                  <div className="mt-0.5 font-bold text-sunrise">Rèm riêng · USB-C</div>
                </div>
                <div className="p-3.5">
                  <div className="text-forest-200/80">Trung chuyển</div>
                  <div className="mt-0.5 font-bold text-white">Tận cửa homestay</div>
                </div>
              </div>
            </div>

            {/* Right: Liquid Glass Interactive Sleeper Cabin Pod Picker */}
            <div className="bm-glass-dark bm-liquid-sheen flex flex-col justify-between rounded-[28px] p-5 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
                    <BedDouble className="h-5 w-5 text-sunrise" aria-hidden="true" />
                    <span>Chọn khoang giường trực tiếp</span>
                  </h2>

                  <div className="inline-flex rounded-full border border-white/15 bg-black/30 p-1">
                    <button
                      type="button"
                      onClick={() => setActiveDeck('lower')}
                      aria-pressed={activeDeck === 'lower'}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        activeDeck === 'lower'
                          ? 'bg-sunset-500 text-white'
                          : 'text-forest-200 hover:text-white'
                      }`}
                    >
                      Tầng 1 (A)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDeck('upper')}
                      aria-pressed={activeDeck === 'upper'}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        activeDeck === 'upper'
                          ? 'bg-sunset-500 text-white'
                          : 'text-forest-200 hover:text-white'
                      }`}
                    >
                      Tầng 2 (B)
                    </button>
                  </div>
                </div>

                {/* Pod Legend */}
                <div className="mt-3 flex flex-wrap gap-4 text-[11px] font-semibold text-forest-200">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-forest-300/40 bg-forest-900" />
                    Còn trống
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-sunset-500" />
                    Đang chọn
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-white/15" />
                    Đã có khách
                  </span>
                </div>

                {/* 2-Column Aisle Cabin Grid */}
                <div className="mt-4 rounded-2xl border border-white/12 bg-[#06150f]/80 p-4">
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-forest-300/80 uppercase">
                    <span>← Đầu xe</span>
                    <span>Lối đi giữa</span>
                    <span>Cửa kính →</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2.5">
                    {visiblePods.map((pod) => {
                      const occupied = OCCUPIED_PODS.has(pod)
                      const picked = selectedPods.includes(pod)
                      return (
                        <button
                          key={pod}
                          type="button"
                          disabled={occupied}
                          onClick={() => togglePod(pod)}
                          aria-pressed={picked}
                          className={`bm-spring-btn flex min-h-[42px] items-center justify-between rounded-xl border px-3 text-xs font-bold transition-colors ${
                            occupied
                              ? 'cursor-not-allowed border-white/5 bg-white/8 text-white/30 line-through'
                              : picked
                                ? 'border-sunrise bg-sunset-500 text-white shadow-[0_0_18px_rgba(249,115,22,0.45)]'
                                : 'border-forest-300/25 bg-forest-900/70 text-forest-100 hover:border-sunrise/60 hover:bg-forest-800'
                          }`}
                        >
                          <span className="font-mono">{pod}</span>
                          <span className="text-[10px] opacity-90">
                            {occupied ? 'Kín' : picked ? 'Đã chọn' : 'Trống'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Live Selected Pod Checkout Summary */}
              <div className="mt-5 rounded-2xl bg-parchment p-4 text-ink shadow-inner">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-ink-muted uppercase">
                      Khoang đã chọn · Xuất phát từ {fare.city}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-black text-forest-800">
                      {selectedPods.join(', ')} ({selectedPods.length} khoang khứ hồi)
                    </div>
                  </div>
                  <div className="tabular-nums font-mono text-2xl font-black text-sunset-600">
                    {formatVnd(totalRoundTrip)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onBookCabinPod({
                      fare,
                      pods: selectedPods,
                      deck: activeDeck,
                      isCouplePod: selectedPods.length >= 2,
                    })
                  }
                  className="bm-cta-sheen bm-spring-btn mt-3.5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-sunset-500 px-5 text-sm font-extrabold text-white shadow-sm hover:bg-sunset-600"
                >
                  <span>Giữ ngay khoang {selectedPods.join(', ')}</span>
                </button>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                  <span>Gộp thêm homestay khi đặt để tự động giảm 5% tổng đơn</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full 12-City Fare Matrix & Interactive Night Route */}
      <NightCabinShowcase
        destination={destination}
        selectedCity={selectedCity}
        onSelectCity={onSelectCity}
        onBookCombo={(f) =>
          onBookCabinPod({ fare: f, pods: selectedPods, deck: activeDeck, isCouplePod: false })
        }
        onJumpToCategory={(cat) => onNavigate(cat === 'homestay' ? '/homestay' : '/thue-xe-may')}
      />
    </div>
  )
}
