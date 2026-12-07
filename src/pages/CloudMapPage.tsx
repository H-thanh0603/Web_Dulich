import { useState } from 'react'
import { Clock, Cloud, Compass, Mountain, Sparkles } from 'lucide-react'
import { CHECKIN_SPOTS, type DestinationId } from '../data/travelData'
import { ExploreToolsSection } from '../components/ExploreToolsSection'

interface CloudMapPageProps {
  activeDestination: DestinationId
  pickupCity: string
  onOpenWeather: () => void
  onBookPlannedTrip: (summary: {
    destinationId: DestinationId
    days: number
    guests: number
    pickupCity: string
    styleLabel: string
    estimatedPerPerson: number
    spots: string[]
  }) => void
}

export function CloudMapPage({
  activeDestination,
  pickupCity,
  onOpenWeather,
  onBookPlannedTrip,
}: CloudMapPageProps) {
  const [cloudAltitudeM, setCloudAltitudeM] = useState(1620)
  const [selectedSpotIdx, setSelectedSpotIdx] = useState(0)
  const [activeTool, setActiveTool] = useState<'map' | 'planner'>('planner')

  const spot = CHECKIN_SPOTS[selectedSpotIdx] ?? CHECKIN_SPOTS[0]
  const spotAltitudeNum = Number(spot.altitude.replace(/[^\d]/g, '')) || 1600
  const aboveClouds = spotAltitudeNum >= cloudAltitudeM
  // Map 1200..2400m -> visual cloud-sea rise percentage (22%..84%)
  const cloudRisePct = Math.round(22 + ((cloudAltitudeM - 1200) / 1200) * 62)

  return (
    <div className="min-h-dvh bg-[#071a15] pb-16 text-white">
      {/* Emerald Radar + Photographic Cloud-Sea Altitude Simulator */}
      <section className="relative overflow-hidden border-b border-emerald-400/15 bg-gradient-to-b from-[#09241c] via-[#071a15] to-[#071a15] pt-[98px] pb-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 45% at 24% 20%, rgba(16, 185, 129, 0.16), transparent 65%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="bm-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] font-bold tracking-[0.18em] text-emerald-300 uppercase">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>RADAR ĐỘ CAO BIỂN MÂY · TỌA ĐỘ SĂN MÂY</span>
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Bản đồ mây &amp; <span className="text-sunrise">Lập lịch trình</span>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-emerald-100/80 sm:text-base">
                Kéo thanh độ cao mực mây để mô phỏng trực tiếp tầng sương phủ qua từng đỉnh núi, kiểm tra tọa độ nào nổi trên biển mây rồi dự toán chi phí chi tiết.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenWeather}
              className="bm-glass-dark bm-spring-btn inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border-sunrise/40 px-5 text-xs font-extrabold text-sunrise lg:self-auto"
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
              <span>Xem radar thời tiết 7 ngày</span>
            </button>
          </div>

          {/* Live Photographic Cloud-Altitude Stage + Liquid Glass Summit Inspector */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div className="overflow-hidden rounded-[28px] border border-emerald-400/20 bg-[#051410] shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
              {/* Live Cloud-Sea Horizon Visual Simulator */}
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={spot.image}
                  alt={spot.name}
                  width={960}
                  height={600}
                  className="h-full w-full object-cover transition-transform duration-500"
                />

                {/* Animated Rising / Falling Volumetric Cloud-Sea Layer */}
                <div
                  aria-hidden="true"
                  style={{ height: `${cloudRisePct}%` }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 transition-[height] duration-300 ease-out"
                >
                  <div
                    className="h-full w-full"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(240, 248, 245, 0) 0%, rgba(242, 249, 246, 0.56) 36%, rgba(244, 250, 248, 0.88) 78%, rgba(246, 248, 247, 0.96) 100%)',
                    }}
                  />
                  {/* Horizon Altitude Indicator Line */}
                  <div className="absolute inset-x-4 top-[22%] flex items-center gap-2">
                    <span className="h-px flex-1 border-t border-dashed border-white/85" />
                    <span className="bm-glass-dark rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-sunrise">
                      MỰC MÂY {cloudAltitudeM.toLocaleString('vi-VN')} M
                    </span>
                    <span className="h-px flex-1 border-t border-dashed border-white/85" />
                  </div>
                </div>

                {/* Top Liquid Glass Status Badge */}
                <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow-md backdrop-blur-md ${
                      aboveClouds
                        ? 'bg-emerald-400/90 text-[#04130e]'
                        : 'bg-amber-400/90 text-[#1c1205]'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {aboveClouds
                      ? `NỔI TRÊN BIỂN MÂY (+${spotAltitudeNum - cloudAltitudeM}m)`
                      : `ĐANG TRONG SƯƠNG MÙ (${spotAltitudeNum - cloudAltitudeM}m)`}
                  </span>

                  <span className="bm-glass-dark tabular-nums rounded-full px-3 py-1.5 font-mono text-xs font-bold text-white">
                    Đỉnh {spot.altitude} · Mây {spot.cloudScore}%
                  </span>
                </div>
              </div>

              {/* Live Cloud Altitude Slider Bar */}
              <div className="border-t border-emerald-400/15 bg-emerald-950/55 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label
                    htmlFor="cloud-alt-slider"
                    className="flex items-center gap-2 font-bold text-emerald-200"
                  >
                    <Mountain className="h-4 w-4 text-sunrise" aria-hidden="true" />
                    <span>Kéo điều chỉnh độ cao mực biển mây</span>
                  </label>
                  <span className="tabular-nums rounded-full bg-emerald-500/20 px-3 py-0.5 font-mono text-sm font-black text-sunrise">
                    {cloudAltitudeM.toLocaleString('vi-VN')} m
                  </span>
                </div>
                <input
                  id="cloud-alt-slider"
                  type="range"
                  min={1200}
                  max={2400}
                  step={20}
                  value={cloudAltitudeM}
                  onChange={(e) => setCloudAltitudeM(Number(e.target.value))}
                  className="mt-2.5 w-full cursor-pointer"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-emerald-300/70">
                  <span>1.200 m (Mây thấp thung lũng)</span>
                  <span>1.800 m (Biển mây đỉnh đèo)</span>
                  <span>2.400 m (Sương phủ kín đỉnh)</span>
                </div>
              </div>
            </div>

            {/* Right: Liquid Glass 8-Summit Selector & Telemetry */}
            <div className="bm-glass-dark bm-liquid-sheen flex flex-col justify-between rounded-[28px] p-5 sm:p-6">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  8 Tọa độ săn mây nổi tiếng nhất Tây Bắc
                </h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {CHECKIN_SPOTS.map((s, idx) => {
                    const active = idx === selectedSpotIdx
                    const sAlt = Number(s.altitude.replace(/[^\d]/g, '')) || 1600
                    const clearAbove = sAlt >= cloudAltitudeM
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedSpotIdx(idx)}
                        aria-pressed={active}
                        className={`bm-spring-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'bg-sunset-500 text-white'
                            : 'border border-emerald-400/20 bg-emerald-950/60 text-emerald-100 hover:bg-emerald-900/60'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${
                            clearAbove ? 'bg-emerald-400' : 'bg-amber-400/70'
                          }`}
                        />
                        <span>{s.name.split(' & ')[0]}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Selected Summit Info */}
                <div className="mt-5 space-y-3 rounded-2xl border border-white/12 bg-black/25 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xl font-extrabold text-white">{spot.name}</h3>
                    <span className="rounded-full bg-sunset-500/20 px-2.5 py-0.5 text-xs font-bold text-sunrise">
                      {spot.difficulty}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-emerald-100/85">{spot.summary}</p>

                  <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                    <div className="rounded-xl bg-white/6 p-3">
                      <div className="flex items-center gap-1 text-emerald-200/75">
                        <Clock className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                        <span>Giờ vàng đẹp nhất</span>
                      </div>
                      <div className="tabular-nums mt-0.5 font-mono font-bold text-white">
                        {spot.bestTime}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/6 p-3">
                      <div className="flex items-center gap-1 text-emerald-200/75">
                        <Mountain className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                        <span>Khoảng cách</span>
                      </div>
                      <div className="mt-0.5 font-bold text-white">{spot.distanceFromCenter}</div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-950/65 p-3 text-xs leading-relaxed text-emerald-100">
                    <strong className="text-sunrise">Mẹo bản địa:</strong> {spot.tips}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integrated 2D Map & Full Budget / Itinerary Planner on Crisp Light Surface */}
      <div className="bg-cloud pb-6 text-ink">
        <ExploreToolsSection
          activeTool={activeTool}
          onChangeTool={setActiveTool}
          activeDestination={activeDestination}
          pickupCity={pickupCity}
          onBookPlannedTrip={onBookPlannedTrip}
        />
      </div>
    </div>
  )
}
