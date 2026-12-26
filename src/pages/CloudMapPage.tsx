import type { Plan } from '../data/booking'
import { useState } from 'react'
import { Clock, Cloud, Mountain } from 'lucide-react'
import { CHECKIN_SPOTS, type DestinationId } from '../data/travelData'
import { ExploreToolsSection } from '../components/ExploreToolsSection'

interface CloudMapPageProps {
  activeDestination: DestinationId
  pickupCity: string
  onOpenWeather: () => void
  onBookPlannedTrip: (plan: Plan) => void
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
    <div className="min-h-dvh bg-[#0c261b] pb-16 text-white">
      {/* Matte Forest Photographic Cloud-Sea Altitude Simulator */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0f2e22] pt-[96px] pb-12">
        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Bản đồ mây &amp; <span className="text-sunrise">Lập lịch trình</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm text-white/75 sm:text-base">
                Kéo thanh độ cao mực mây để mô phỏng trực tiếp tầng sương phủ qua từng đỉnh núi, kiểm tra tọa độ nào nổi trên biển mây rồi dự toán chi phí chi tiết.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenWeather}
              className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-xl border border-white/18 bg-white/6 px-4 text-xs font-semibold text-sunrise transition-colors hover:bg-white/12 lg:self-auto"
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
              <span>Xem radar thời tiết 7 ngày</span>
            </button>
          </div>

          {/* Live Photographic Cloud-Altitude Stage + Summit Inspector */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0d1411]">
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
                        'linear-gradient(180deg, rgba(244, 241, 234, 0) 0%, rgba(244, 241, 234, 0.56) 36%, rgba(244, 241, 234, 0.88) 78%, rgba(244, 241, 234, 0.96) 100%)',
                    }}
                  />
                  {/* Horizon Altitude Indicator Line */}
                  <div className="absolute inset-x-4 top-[22%] flex items-center gap-2">
                    <span className="h-px flex-1 border-t border-dashed border-white/85" />
                    <span className="rounded-md bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-medium text-sunrise">
                      Mực mây {cloudAltitudeM.toLocaleString('vi-VN')} m
                    </span>
                    <span className="h-px flex-1 border-t border-dashed border-white/85" />
                  </div>
                </div>

                {/* Top Status Tag */}
                <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      aboveClouds
                        ? 'bg-forest-800/95 text-white'
                        : 'bg-sunset-500/95 text-white'
                    }`}
                  >
                    {aboveClouds
                      ? `Nổi trên biển mây (+${spotAltitudeNum - cloudAltitudeM}m)`
                      : `Đang trong sương mù (${spotAltitudeNum - cloudAltitudeM}m)`}
                  </span>

                  <span className="tabular-nums rounded-lg bg-black/70 px-3 py-1.5 font-mono text-xs font-medium text-white">
                    Đỉnh {spot.altitude} · Mây {spot.cloudScore}%
                  </span>
                </div>
              </div>

              {/* Live Cloud Altitude Slider Bar */}
              <div className="border-t border-white/10 bg-[#121a16] px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label
                    htmlFor="cloud-alt-slider"
                    className="flex items-center gap-2 font-medium text-white/85"
                  >
                    <Mountain className="h-4 w-4 text-sunrise" aria-hidden="true" />
                    <span>Kéo điều chỉnh độ cao mực biển mây</span>
                  </label>
                  <span className="tabular-nums rounded-md bg-white/8 px-2.5 py-0.5 font-mono text-sm font-semibold text-sunrise">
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
                <div className="mt-1 flex justify-between font-mono text-[10px] text-white/55">
                  <span>1.200 m (Mây thấp thung lũng)</span>
                  <span>1.800 m (Biển mây đỉnh đèo)</span>
                  <span>2.400 m (Sương phủ kín đỉnh)</span>
                </div>
              </div>
            </div>

            {/* Right: 8-Summit Selector & Telemetry */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#123728] p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  8 tọa độ săn mây Tây Bắc
                </h2>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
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
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-sunset-500 font-semibold text-white'
                            : 'border border-white/12 bg-white/5 text-white/85 hover:bg-white/10'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            clearAbove ? 'bg-sunrise' : 'bg-white/35'
                          }`}
                        />
                        <span>{s.name.split(' & ')[0]}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Selected Summit Info */}
                <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-black/25 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-white">{spot.name}</h3>
                    <span className="rounded-md bg-white/10 px-2.5 py-0.5 text-xs font-medium text-sunrise">
                      {spot.difficulty}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-white/75">{spot.summary}</p>

                  <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                    <div className="rounded-lg bg-white/5 p-3">
                      <div className="flex items-center gap-1 text-white/65">
                        <Clock className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                        <span>Giờ vàng đẹp nhất</span>
                      </div>
                      <div className="tabular-nums mt-0.5 font-mono font-semibold text-white">
                        {spot.bestTime}
                      </div>
                    </div>
                    <div className="rounded-lg bg-white/5 p-3">
                      <div className="flex items-center gap-1 text-white/65">
                        <Mountain className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                        <span>Khoảng cách</span>
                      </div>
                      <div className="mt-0.5 font-semibold text-white">{spot.distanceFromCenter}</div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-white/4 p-3 text-xs leading-relaxed text-white/85">
                    <strong className="font-semibold text-sunrise">Mẹo bản địa:</strong> {spot.tips}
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
