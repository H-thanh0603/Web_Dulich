import { useState, type CSSProperties } from 'react'
import { Bus, Clock, MapPin, Pause, Phone, Play } from 'lucide-react'
import {
  PICKUP_FARES,
  type DestinationInfo,
  type PickupFare,
} from '../data/travelData'
import { Tilt3D } from './Tilt3D'

interface NightCabinShowcaseProps {
  destination: DestinationInfo
  selectedCity: string
  onSelectCity: (city: string) => void
  onBookCombo: (fare: PickupFare) => void
  onJumpToCategory: (cat: 'homestay' | 'motorbike') => void
}

export function NightCabinShowcase({
  destination,
  selectedCity,
  onSelectCity,
  onBookCombo,
  onJumpToCategory,
}: NightCabinShowcaseProps) {
  const [direction, setDirection] = useState<'outbound' | 'return'>('outbound')
  const [activeStopIdx, setActiveStopIdx] = useState(0)
  const [busPlaying, setBusPlaying] = useState(true)

  const selectedFare =
    PICKUP_FARES.find((f) => f.city === selectedCity) ?? PICKUP_FARES[0]

  const stops =
    direction === 'outbound' ? destination.outboundStops : destination.returnStops

  const leftFares = PICKUP_FARES.slice(0, 6)
  const rightFares = PICKUP_FARES.slice(6)

  return (
    <section
      id="cabin"
      className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6 sm:pt-16 lg:px-10"
    >
      <div className="bm-scroll-reveal relative overflow-hidden rounded-[26px] bg-[#0f2e22] p-5 text-white shadow-[0_20px_54px_rgba(15,46,34,0.18)] sm:p-8 lg:p-10">
        {/* Subtle Twinkling Starry Night Sky & Floating Crescent Moon Decor */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 220"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 w-full opacity-90"
          preserveAspectRatio="xMidYMin slice"
        >
          <defs>
            <radialGradient id="bmMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="bm-moon-float">
            <circle cx="640" cy="48" r="92" fill="url(#bmMoonGlow)" />
            <path
              d="M645 14 A28 28 0 1 0 672 58 A22 22 0 1 1 645 14 Z"
              fill="#f7e4b4"
              opacity="0.95"
            />
          </g>
          <circle className="bm-star-twinkle" style={{ '--tw': '3.2s', '--td': '0s' } as CSSProperties} cx="140" cy="42" r="1.6" fill="#e2f3e8" />
          <circle className="bm-star-twinkle" style={{ '--tw': '4.4s', '--td': '0.9s' } as CSSProperties} cx="290" cy="75" r="1.4" fill="#e2f3e8" />
          <circle className="bm-star-twinkle" style={{ '--tw': '2.9s', '--td': '1.4s' } as CSSProperties} cx="460" cy="28" r="1.8" fill="#fde68a" />
          <circle className="bm-star-twinkle" style={{ '--tw': '3.8s', '--td': '0.4s' } as CSSProperties} cx="520" cy="86" r="1.3" fill="#e2f3e8" />
          <circle className="bm-star-twinkle" style={{ '--tw': '4.1s', '--td': '1.8s' } as CSSProperties} cx="780" cy="36" r="1.6" fill="#e2f3e8" />
          <circle className="bm-star-twinkle" style={{ '--tw': '3.3s', '--td': '0.6s' } as CSSProperties} cx="940" cy="64" r="1.8" fill="#fde68a" />
          <circle className="bm-star-twinkle" style={{ '--tw': '4.6s', '--td': '2.1s' } as CSSProperties} cx="1090" cy="38" r="1.4" fill="#e2f3e8" />
        </svg>

        {/* Top Header */}
        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-white sm:text-5xl">
              Cabin {destination.name}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-forest-200/90 sm:text-base">
              Đồng hành cùng bạn trên mọi cung đèo vùng cao. Chọn tỉnh xuất phát bên dưới để cập nhật giá combo theo điểm đón thực tế.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl border border-white/12 bg-white/6 px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-forest-200/85">
                <Clock className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                <span>Xuất phát từ {selectedFare.city}</span>
              </div>
              <div className="tabular-nums mt-0.5 text-sm font-bold text-white sm:text-base">
                {selectedFare.departTime} hằng ngày
              </div>
            </div>

            <div className="rounded-xl border border-white/12 bg-white/6 px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-forest-200/85">
                <MapPin className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                <span>Điểm đón chính</span>
              </div>
              <div className="mt-0.5 text-sm font-bold text-white sm:text-base">
                {selectedFare.pickupPoint}
              </div>
            </div>
          </div>
        </div>

        {/* Main Bento Split: Warm Parchment Fare Matrix + Vibrant Sunset Combo Card */}
        <div className="relative z-10 mt-7 grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_1fr]">
          {/* Left: Warm Parchment Fare Table */}
          <div className="rounded-[22px] bg-parchment p-5 text-ink shadow-inner sm:p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-extrabold tracking-tight text-ink">
                Bảng giá vé theo nơi đón
              </h3>
              <span className="text-xs font-semibold text-ink-muted">
                Giá khứ hồi / khách · Bấm chọn nơi đón
              </span>
            </div>

            <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {[leftFares, rightFares].map((col, colIdx) => (
                <div key={colIdx} className="divide-y divide-forest-900/10">
                  {col.map((fare) => {
                    const isSelected = fare.city === selectedFare.city
                    return (
                      <button
                        key={fare.city}
                        type="button"
                        onClick={() => onSelectCity(fare.city)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-3 text-left transition-colors ${
                          isSelected
                            ? 'bg-sunset-100/80 text-sunset-700'
                            : 'hover:bg-forest-100/60'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm font-semibold">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${
                              isSelected ? 'bg-sunset-600' : 'bg-forest-300'
                            }`}
                          />
                          <span>{fare.city}</span>
                        </span>
                        <span
                          className={`tabular-nums text-sm font-bold ${
                            isSelected ? 'text-sunset-600' : 'text-ink'
                          }`}
                        >
                          {fare.roundTripK}k
                        </span>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-ink-muted">
              Đã bao gồm xe trung chuyển 16 chỗ lên tận homestay trung tâm. Không phát sinh phụ phí cuối tuần cho nhóm đặt trước 5 ngày.
            </p>
          </div>

          {/* Right: Solid Sunset Combo Card + Two Quiet Tiles */}
          <div className="flex flex-col gap-3.5">
            <Tilt3D maxTilt={2} className="flex flex-1 flex-col rounded-[22px]">
              <div className="flex h-full flex-1 flex-col justify-between rounded-[22px] bg-sunset-500 p-6 text-white">
                <div>
                  <span className="inline-block rounded-full bg-white/18 px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
                    Trọn gói 2 ngày 1 đêm
                  </span>
                  <h3 className="mt-3 text-lg leading-snug font-bold text-white sm:text-xl">
                    Xe cabin + Homestay view kính {destination.name}
                  </h3>
                </div>

                <div className="mt-6">
                  <div className="tabular-nums text-5xl font-extrabold tracking-[-0.03em] text-white sm:text-[54px]">
                    {selectedFare.comboBaseK}k
                  </div>
                  <p className="mt-1 text-sm text-white/90">
                    Giá từ {selectedFare.city}, gồm vé xe khứ hồi &amp; phòng view mây
                  </p>

                  <button
                    type="button"
                    onClick={() => onBookCombo(selectedFare)}
                    className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-sunset-600 transition-colors hover:bg-sunset-50"
                  >
                    Đặt combo
                  </button>
                </div>
              </div>
            </Tilt3D>

            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => onJumpToCategory('homestay')}
                className="rounded-2xl border border-white/12 bg-white/6 p-4 text-left transition-colors hover:border-sunrise/40 hover:bg-white/10"
              >
                <div className="text-xs font-medium text-forest-200">Homestay lẻ view kính</div>
                <div className="tabular-nums mt-1 text-base font-extrabold text-white">
                  từ <span className="text-sunrise">520k</span>/đêm
                </div>
              </button>

              <button
                type="button"
                onClick={() => onJumpToCategory('motorbike')}
                className="rounded-2xl border border-white/12 bg-white/6 p-4 text-left transition-colors hover:border-sunrise/40 hover:bg-white/10"
              >
                <div className="text-xs font-medium text-forest-200">Thuê xe máy giao tận nơi</div>
                <div className="tabular-nums mt-1 text-base font-extrabold text-white">
                  <span className="text-sunrise">180k</span>/ngày
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Flat Horizontal Night Route Timeline */}
        <div className="relative z-10 mt-6 rounded-[22px] border border-white/10 bg-[#0b2319] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Ngủ một giấc, mở mắt là tới mây.
              </h3>
              <p className="mt-0.5 text-xs text-forest-200/85 sm:text-sm">
                {direction === 'outbound'
                  ? `Chiều đi · Hà Nội → ${destination.name} · ${destination.travelHours}`
                  : `Chiều về · ${destination.name} → Hà Nội · ${destination.travelHours}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBusPlaying((v) => !v)}
                aria-label={busPlaying ? 'Tạm dừng chuyển động xe chạy' : 'Tiếp tục chuyển động xe chạy'}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/6 px-3 text-xs font-medium text-forest-100 transition-colors hover:bg-white/12"
              >
                {busPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Dừng</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Chạy</span>
                  </>
                )}
              </button>

              {/* Outbound / Return Toggle */}
              <div className="inline-flex rounded-full border border-white/15 bg-white/8 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDirection('outbound')
                    setActiveStopIdx(0)
                  }}
                  aria-pressed={direction === 'outbound'}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    direction === 'outbound'
                      ? 'bg-white text-forest-900'
                      : 'text-forest-200 hover:text-white'
                  }`}
                >
                  Chiều đi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDirection('return')
                    setActiveStopIdx(0)
                  }}
                  aria-pressed={direction === 'return'}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    direction === 'return'
                      ? 'bg-white text-forest-900'
                      : 'text-forest-200 hover:text-white'
                  }`}
                >
                  Chiều về
                </button>
              </div>
            </div>
          </div>

          {/* Flat 4-Waypoint Horizontal Rail (no boxed cards) */}
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
            {stops.map((stop, idx) => {
              const isSelected = activeStopIdx === idx
              const isLast = idx === stops.length - 1
              return (
                <button
                  key={`${direction}-${stop.time}-${stop.title}`}
                  type="button"
                  onClick={() => setActiveStopIdx(idx)}
                  aria-pressed={isSelected}
                  className="group text-left focus-visible:outline-offset-4"
                >
                  <div className="mb-3 flex items-center">
                    <span
                      aria-hidden="true"
                      className={`h-3 w-3 shrink-0 rounded-full border-2 transition-colors ${
                        isSelected
                          ? 'border-sunrise bg-sunrise'
                          : isLast
                            ? 'border-sunrise bg-transparent'
                            : 'border-white/55 bg-transparent group-hover:border-white'
                      }`}
                    />
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="ml-2 hidden h-px flex-1 bg-white/25 lg:block"
                      />
                    )}
                  </div>
                  <div
                    className={`tabular-nums text-2xl font-extrabold tracking-tight sm:text-[28px] ${
                      isLast || isSelected ? 'text-sunrise' : 'text-white'
                    }`}
                  >
                    {stop.time}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-white">{stop.title}</div>
                  <div className="text-xs text-forest-200/75">{stop.detail}</div>
                </button>
              )
            })}
          </div>

          {/* Active Waypoint Note */}
          <p className="mt-4 text-xs text-forest-100/85">
            <strong className="text-sunrise">
              {stops[activeStopIdx]?.time} · {stops[activeStopIdx]?.title}:
            </strong>{' '}
            {stops[activeStopIdx]?.note}
          </p>

          {/* Animated Dashed Highway & Cabin Bus */}
          <div className="relative mt-4 overflow-hidden pt-1 pb-1">
            <div className="bm-bus-track-runner w-full" data-playing={busPlaying}>
              <div className="relative inline-flex items-center gap-1.5 rounded-md bg-sunset-500 px-2.5 py-1 text-[11px] font-bold text-white">
                <Bus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cabin</span>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="mt-1.5 border-t border-dashed border-white/25"
            />
          </div>

          {/* Bottom Trust Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="text-xs font-bold tracking-[0.14em] text-sunrise uppercase">
              An toàn · Tiện lợi · Đúng giờ
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="tel:0357452952"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-forest-900 transition-colors hover:bg-forest-50"
              >
                <Phone className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                <span className="tabular-nums">Gọi 0357 452 952</span>
              </a>
              <button
                type="button"
                onClick={() => onBookCombo(selectedFare)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-sunset-500 px-5 text-xs font-bold text-white transition-colors hover:bg-sunset-600"
              >
                <span>Giữ chỗ cabin ngay</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
