import { useEffect, useState } from 'react'
import { BedDouble, CheckCircle2, Moon, ShieldCheck, Sunrise, Wifi } from 'lucide-react'
import {
  PICKUP_FARES,
  formatVnd,
  type DestinationInfo,
  type PickupFare,
} from '../data/travelData'
import { api } from '../data/api'
import { addDays, CABIN_PODS, countNights, todayInVietnam } from '../data/booking'
import { NightCabinShowcase } from '../components/NightCabinShowcase'

interface CabinPageProps {
  destination: DestinationInfo
  selectedCity: string
  checkIn: string
  checkOut: string
  inventoryVersion: number
  onDatesChange: (checkIn: string, checkOut: string) => void
  onSelectCity: (city: string) => void
  onBookCabinPod: (opts: {
    fare: PickupFare
    pods: string[]
  }) => void
  onNavigate: (route: string) => void
  onBookCombo: (fare: PickupFare) => void
}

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
  checkIn,
  checkOut,
  inventoryVersion,
  onDatesChange,
  onSelectCity,
  onBookCabinPod,
  onNavigate,
  onBookCombo,
}: CabinPageProps) {
  const [activeDeck, setActiveDeck] = useState<'lower' | 'upper'>('lower')
  const [timeMode, setTimeMode] = useState<'night' | 'dawn'>('night')
  const [activeHotspot, setActiveHotspot] = useState(CABIN_HOTSPOTS[1])
  const [pickedPods, setPickedPods] = useState<string[]>([])
  const [inventory, setInventory] = useState<{ query: string; occupied: string[] | null; error: string } | null>(null)
  const fare = PICKUP_FARES.find((item) => item.city === selectedCity) ?? PICKUP_FARES[0]
  const query = [fare.city, destination.id, checkIn, checkOut, inventoryVersion].join('|')
  const availability = inventory?.query === query ? inventory.occupied : null
  const availabilityError = inventory?.query === query ? inventory.error : ''
  const visiblePods = activeDeck === 'lower' ? CABIN_PODS.slice(0, 10) : CABIN_PODS.slice(10)
  const selectedPods = pickedPods.filter((pod) => availability && !availability.includes(pod))

  useEffect(() => {
    let active = true
    const refresh = () => {
      void api.cabin(fare.city, destination.id, checkIn, checkOut).then((data) => {
        if (!active) return
        setInventory({ query, occupied: data.occupied, error: '' })
          }).catch((error: unknown) => {
        if (!active) return
        setInventory({ query, occupied: null, error: error instanceof Error ? error.message : 'Chưa tải được tình trạng khoang.' })
      })
    }
    if (countNights(checkIn, checkOut) >= 1) refresh()
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
    }
  }, [query, fare.city, destination.id, checkIn, checkOut])

  const togglePod = (pod: string) => {
    setPickedPods((prev) => prev.includes(pod) ? prev.filter((item) => item !== pod)
      : prev.length < 10 ? [...prev, pod] : prev)
  }

  const totalRoundTrip = fare.roundTripK * 1000 * selectedPods.length

  return (
    <div className="min-h-dvh bg-[#0c261b] pb-16 text-white">
      {/* Matte Forest Cabin Interior Showcase */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0f2e22] pt-[96px] pb-12">
        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Xe cabin đêm <span className="text-sunrise">đi {destination.name}</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm text-white/75 sm:text-base">
                Chạm vào từng điểm trên ảnh khoang cabin thực tế để xem chi tiết tiện nghi, sau đó chọn thẳng số giường Tầng 1 hoặc Tầng 2 bạn thích.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setTimeMode((t) => (t === 'night' ? 'dawn' : 'night'))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-4 text-xs font-medium text-white transition-colors hover:bg-white/12"
            >
              {timeMode === 'night' ? (
                <>
                  <Sunrise className="h-4 w-4 text-sunrise" aria-hidden="true" />
                  <span>Xem ánh sáng Bình minh</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-white/75" aria-hidden="true" />
                  <span>Xem không gian Chạy đêm</span>
                </>
              )}
            </button>
          </div>

          {/* Asymmetric Split: Left Full-Bleed Cabin Photo | Right Seat Picker */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
            {/* Left: Interactive Photographic Cabin Stage */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0d1411]">
              <div className="relative aspect-[16/11] w-full flex-1 overflow-hidden">
                <img
                  src="/images/exp-night-cabin.webp"
                  alt="Nội thất khoang xe cabin giường nằm VIP đi vùng cao"
                  width={960}
                  height={716}
                  className={`h-full w-full object-cover transition-[filter,transform] duration-500 ${
                    timeMode === 'dawn'
                      ? 'brightness-110 contrast-105 saturate-110'
                      : 'brightness-90 contrast-105'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-transparent to-black/30"
                />

                {/* Top Status Note */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-lg bg-black/65 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-xs">
                  <Wifi className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                  <span>Chạm các điểm trên ảnh để xem tiện nghi khoang</span>
                </div>

                {/* Clickable Hotspots */}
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
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'z-20 border-white/70 bg-sunset-500 text-white'
                          : 'border-white/25 bg-black/65 text-white hover:border-sunrise'
                      }`}
                    >
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-sunrise" />
                      {spot.label.split(' ')[0]} {spot.label.split(' ')[1]}
                    </button>
                  )
                })}

                {/* Bottom Hotspot Inspector */}
                <div className="bm-glass-dark absolute inset-x-4 bottom-4 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-sunrise">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{activeHotspot.label}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-white/85">
                        {activeHotspot.detail}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Spec Strip */}
              <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-white/3 text-center text-xs">
                <div className="p-3.5">
                  <div className="text-white/60">Giường rộng</div>
                  <div className="tabular-nums mt-0.5 font-mono text-sm font-semibold text-white">
                    90 × 185 cm
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-white/60">Tiện ích khoang</div>
                  <div className="mt-0.5 font-medium text-sunrise">Rèm riêng · USB-C</div>
                </div>
                <div className="p-3.5">
                  <div className="text-white/60">Trung chuyển</div>
                  <div className="mt-0.5 font-medium text-white">Tận cửa homestay</div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Sleeper Cabin Pod Picker */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#123728] p-5 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
                    <BedDouble className="h-5 w-5 text-sunrise" aria-hidden="true" />
                    <span>Chọn khoang giường</span>
                  </h2>

                  <div className="inline-flex rounded-lg border border-white/12 bg-black/30 p-1">
                    <button
                      type="button"
                      onClick={() => setActiveDeck('lower')}
                      aria-pressed={activeDeck === 'lower'}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        activeDeck === 'lower'
                          ? 'bg-sunset-500 font-semibold text-white'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      Tầng 1 (A)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDeck('upper')}
                      aria-pressed={activeDeck === 'upper'}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        activeDeck === 'upper'
                          ? 'bg-sunset-500 font-semibold text-white'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      Tầng 2 (B)
                    </button>
                  </div>
                </div>

                {/* Pod Legend */}
                <div className="mt-3 flex flex-wrap gap-4 text-[11px] font-medium text-white/70">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-white/25 bg-white/6" />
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

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <label>
                    Ngày đi
                    <input type="date" value={checkIn} min={todayInVietnam()}
                      onChange={(event) => {
                        const day = event.target.value
                        if (day) onDatesChange(day, checkOut > day ? checkOut : addDays(day, 1))
                      }}
                      className="mt-1 block w-full rounded-lg border border-white/20 bg-forest-900 p-2" />
                  </label>
                  <label>
                    Ngày về
                    <input type="date" value={checkOut} min={addDays(checkIn, 1)}
                      onChange={(event) => { if (event.target.value) onDatesChange(checkIn, event.target.value) }}
                      className="mt-1 block w-full rounded-lg border border-white/20 bg-forest-900 p-2" />
                  </label>
                </div>
                {availabilityError && <p role="alert" className="mt-2 text-xs text-sunrise">{availabilityError}</p>}
                {!availability && !availabilityError && <p role="status" className="mt-2 text-xs text-white/80">
                  {countNights(checkIn, checkOut) >= 1 ? 'Đang kiểm tra khoang…' : 'Ngày về phải sau ngày đi.'}
                </p>}

                {/* 2-Column Aisle Cabin Grid */}
                <div className="mt-4 rounded-xl border border-white/10 bg-[#0d1411] p-4">
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-white/55">
                    <span>← Đầu xe</span>
                    <span>Lối đi giữa</span>
                    <span>Cửa kính →</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2.5">
                    {visiblePods.map((pod) => {
                      const occupied = availability?.includes(pod)
                      const picked = selectedPods.includes(pod)
                      return (
                        <button
                          key={pod}
                          type="button"
                          disabled={!availability || occupied}
                          onClick={() => togglePod(pod)}
                          aria-pressed={picked}
                          className={`flex min-h-[42px] items-center justify-between rounded-lg border px-3 text-xs font-medium transition-colors ${
                            occupied
                              ? 'cursor-not-allowed border-white/5 bg-white/5 text-white/30 line-through'
                              : picked
                                ? 'border-sunrise/80 bg-sunset-500 font-semibold text-white'
                                : 'border-white/15 bg-white/6 text-white/90 hover:border-sunrise/50 hover:bg-white/10'
                          }`}
                        >
                          <span className="font-mono">{pod}</span>
                          <span className="text-[10px] opacity-90">
                            {!availability ? 'Chưa kiểm tra' : occupied ? 'Kín' : picked ? 'Đã chọn' : 'Trống'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Live Selected Pod Checkout Summary */}
              <div className="mt-5 rounded-xl bg-parchment p-4 text-ink">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-ink-muted">
                      Khoang đã chọn · Xuất phát từ {fare.city}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-ink">
                      {selectedPods.join(', ')} ({selectedPods.length} khoang khứ hồi)
                    </div>
                  </div>
                  <div className="tabular-nums font-mono text-2xl font-semibold text-sunset-600">
                    {formatVnd(totalRoundTrip)}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!selectedPods.length}
                  onClick={() =>
                    onBookCabinPod({
                      fare,
                      pods: selectedPods,
                    })
                  }
                  className="mt-3.5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sunset-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-sunset-600"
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
          selectedPods.length && f.city === fare.city ? onBookCabinPod({ fare: f, pods: selectedPods }) : onBookCombo(f)
        }
        onJumpToCategory={(cat) => onNavigate(cat === 'homestay' ? '/homestay' : '/thue-xe-may')}
      />
    </div>
  )
}
