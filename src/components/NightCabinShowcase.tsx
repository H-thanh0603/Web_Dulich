import { useState, type CSSProperties } from 'react'
import { Bus, Clock, MapPin, Pause, Phone, Play, Sparkles } from 'lucide-react'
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
      <div className="bm-scroll-reveal relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#0b231a] via-[#0d281e] to-[#081b14] p-5 text-white shadow-[0_24px_64px_rgba(10,32,23,0.2)] sm:p-8 lg:p-10">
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
            <p className="text-[11px] font-bold tracking-[0.18em] text-sunrise uppercase">
              XE CABIN GIƯỜNG NẰM · KHỨ HỒI
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Cabin {destination.name}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-forest-200/90 sm:text-base">
              Đồng hành cùng bạn trên mọi cung đèo vùng cao. Chọn tỉnh xuất phát bên dưới để cập nhật giá combo theo điểm đón thực tế.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/12 bg-white/6 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-forest-200">
                <Clock className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                <span>Xuất phát từ {selectedFare.city}</span>
              </div>
              <div className="tabular-nums mt-0.5 text-sm font-bold text-white sm:text-base">
                {selectedFare.departTime} hằng ngày
              </div>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/6 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-forest-200">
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
                          className={`tabular-nums font-mono text-sm font-extrabold ${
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

          {/* Right: 3D Tilt Sunset Orange Hero Combo Card + Two Frosted Mini Tiles */}
          <div className="flex flex-col gap-3.5">
            <Tilt3D maxTilt={6} className="flex flex-1 flex-col rounded-[22px]">
              <div className="flex h-full flex-1 flex-col justify-between rounded-[22px] bg-gradient-to-br from-sunset-500 to-sunset-600 p-6 text-white shadow-[0_16px_38px_rgba(234,88,12,0.38)]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>TRỌN GÓI 2 NGÀY 1 ĐÊM</span>
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold leading-snug text-white sm:text-xl">
                    Xe cabin + Homestay view kính {destination.name}
                  </h3>
                </div>

                <div className="mt-6">
                  <div className="tabular-nums text-5xl font-black tracking-tight text-white sm:text-[54px]">
                    {selectedFare.comboBaseK}k
                  </div>
                  <p className="mt-1 text-sm font-medium text-sunset-50">
                    Giá từ {selectedFare.city}, gồm vé xe khứ hồi & phòng view mây
                  </p>

                  <button
                    type="button"
                    onClick={() => onBookCombo(selectedFare)}
                    className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-6 text-sm font-extrabold text-sunset-700 shadow-sm transition-colors hover:bg-sunset-50"
                  >
                    Đặt combo này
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

        {/* Bottom Interactive Night Route Timeline ("Ngủ một giấc, mở mắt là tới mây") */}
        <div className="relative z-10 mt-6 rounded-[22px] border border-white/10 bg-[#061811]/85 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Ngủ một giấc, mở mắt là tới mây.
              </h3>
              <p className="mt-0.5 text-xs font-medium text-forest-200 sm:text-sm">
                {direction === 'outbound'
                  ? `Chiều đi · Hà Nội → ${destination.name} · ${destination.travelHours}`
                  : `Chiều về · ${destination.name} → Hà Nội · ${destination.travelHours}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* WCAG 2.2.2 Pause/Play control for animated route indicator */}
              <button
                type="button"
                onClick={() => setBusPlaying((v) => !v)}
                aria-label={busPlaying ? 'Tạm dừng chuyển động xe chạy' : 'Tiếp tục chuyển động xe chạy'}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 text-xs font-semibold text-forest-100 transition-colors hover:bg-white/15"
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

          {/* 4 Interactive Waypoints */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stops.map((stop, idx) => {
              const isSelected = activeStopIdx === idx
              const isEndpoint = idx === 0 || idx === stops.length - 1
              return (
                <button
                  key={`${direction}-${stop.time}-${stop.title}`}
                  type="button"
                  onClick={() => setActiveStopIdx(idx)}
                  className={`group rounded-2xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-sunrise/50 bg-white/10'
                      : 'border-white/8 bg-white/3 hover:border-white/20 hover:bg-white/6'
                  }`}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-3 w-3 rounded-full border-2 ${
                        isSelected
                          ? 'bm-beacon-dot border-sunrise bg-sunset-500'
                          : isEndpoint
                            ? 'border-sunrise bg-transparent'
                            : 'border-forest-300/70 bg-transparent'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-gradient-to-r from-white/25 to-transparent"
                    />
                  </div>
                  <div
                    className={`tabular-nums font-mono text-2xl font-extrabold sm:text-[26px] ${
                      idx === stops.length - 1 ? 'text-sunrise' : 'text-white'
                    }`}
                  >
                    {stop.time}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-white">{stop.title}</div>
                  <div className="text-xs text-forest-200/80">{stop.detail}</div>
                </button>
              )
            })}
          </div>

          {/* Selected Waypoint Detail Note */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-forest-100">
            <span>
              <strong className="text-sunrise">{stops[activeStopIdx]?.time} · {stops[activeStopIdx]?.title}:</strong>{' '}
              {stops[activeStopIdx]?.note}
            </span>
          </div>

          {/* Animated Dashed Highway & Cabin Bus with glowing headlight cone */}
          <div className="relative mt-5 overflow-hidden pt-2 pb-1">
            <div className="bm-bus-track-runner w-full" data-playing={busPlaying}>
              <div className="relative inline-flex items-center gap-1.5 rounded-lg bg-sunset-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-[0_0_22px_rgba(249,115,22,0.65)]">
                <Bus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CABIN</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-full h-5 w-16 -translate-y-1/2"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(253, 224, 71, 0.55), rgba(253, 224, 71, 0))',
                    clipPath: 'polygon(0 28%, 100% 0, 100% 100%, 0 72%)',
                  }}
                />
              </div>
            </div>
            <div
              aria-hidden="true"
              className="mt-1.5 border-t-2 border-dashed border-forest-300/35"
            />
          </div>

          {/* Bottom Trust Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="text-[11px] font-bold tracking-[0.18em] text-sunrise uppercase">
              AN TOÀN · TIỆN LỢI · ĐÚNG GIỜ
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="tel:0357452952"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-4 text-xs font-extrabold text-forest-900 transition-colors hover:bg-forest-50"
              >
                <Phone className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                <span className="tabular-nums">Gọi 0357 452 952</span>
              </a>
              <button
                type="button"
                onClick={() => onBookCombo(selectedFare)}
                className="bm-cta-sheen inline-flex min-h-[42px] items-center gap-2 rounded-full bg-sunset-500 px-5 text-xs font-extrabold text-white transition-colors hover:bg-sunset-600"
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
