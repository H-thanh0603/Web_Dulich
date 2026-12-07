import { useMemo, useState } from 'react'
import {
  Calculator,
  Check,
  Clock,
  CloudSun,
  Compass,
  Map,
  Mountain,
  Plus,
  Route,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  CHECKIN_SPOTS,
  DESTINATIONS,
  PICKUP_FARES,
  formatVnd,
  type CheckinSpot,
  type DestinationId,
} from '../data/travelData'
import { Tilt3D } from './Tilt3D'

interface ExploreToolsSectionProps {
  activeTool: 'map' | 'planner'
  onChangeTool: (tool: 'map' | 'planner') => void
  activeDestination: DestinationId
  pickupCity: string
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

type StayTier = 'budget' | 'cloud-view' | 'retreat'

const STAY_TIERS: { id: StayTier; label: string; perNightPerPerson: number; desc: string }[] = [
  { id: 'budget', label: 'Homestay bản địa', perNightPerPerson: 260000, desc: 'Phòng gỗ ấm áp trung tâm' },
  { id: 'cloud-view', label: 'Bungalow view mây', perNightPerPerson: 420000, desc: 'Cửa kính tràn viền, đệm sưởi' },
  { id: 'retreat', label: 'Retreat & Glamping', perNightPerPerson: 690000, desc: 'Bồn tắm gỗ / lò sưởi củi' },
]

export function ExploreToolsSection({
  activeTool,
  onChangeTool,
  activeDestination,
  pickupCity,
  onBookPlannedTrip,
}: ExploreToolsSectionProps) {
  const [selectedSpotId, setSelectedSpotId] = useState<string>(CHECKIN_SPOTS[0].id)
  const [plannedSpotIds, setPlannedSpotIds] = useState<string[]>([
    'song-lung',
    'dinh-gio',
    'thao-nguyen',
    'bep-am-vung-cao',
  ])

  // Trip Planner Controls (override local choice or follow active destination/pickup)
  const [planDestOverride, setPlanDestOverride] = useState<DestinationId | null>(null)
  const [planDays, setPlanDays] = useState<2 | 3 | 4>(2)
  const [planGuests, setPlanGuests] = useState<number>(2)
  const [planCityOverride, setPlanCityOverride] = useState<string | null>(null)
  const [planTier, setPlanTier] = useState<StayTier>('cloud-view')
  const [includeMotorbike, setIncludeMotorbike] = useState(true)

  const planDest = planDestOverride ?? activeDestination
  const planCity = planCityOverride ?? pickupCity

  const selectedSpot: CheckinSpot =
    CHECKIN_SPOTS.find((s) => s.id === selectedSpotId) ?? CHECKIN_SPOTS[0]

  const toggleSpotInPlan = (id: string) => {
    setPlannedSpotIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const budget = useMemo(() => {
    const fare = PICKUP_FARES.find((f) => f.city === planCity) ?? PICKUP_FARES[0]
    const nights = planDays - 1
    const tier = STAY_TIERS.find((t) => t.id === planTier) ?? STAY_TIERS[1]

    const cabinPerPerson = fare.roundTripK * 1000
    const stayPerPerson = tier.perNightPerPerson * nights
    const motorbikePerPerson = includeMotorbike
      ? Math.round((190000 * planDays) / Math.min(2, planGuests))
      : 120000 // xe ôm trung chuyển nhẹ
    const foodAndEntryPerPerson = 240000 * planDays
    const perPerson = cabinPerPerson + stayPerPerson + motorbikePerPerson + foodAndEntryPerPerson
    const groupTotal = perPerson * planGuests

    return {
      cabinPerPerson,
      stayPerPerson,
      motorbikePerPerson,
      foodAndEntryPerPerson,
      perPerson,
      groupTotal,
      tierLabel: tier.label,
      nights,
    }
  }, [planCity, planDays, planTier, includeMotorbike, planGuests])

  const destInfo = DESTINATIONS.find((d) => d.id === planDest) ?? DESTINATIONS[0]

  const generatedDays = useMemo(() => {
    const chosenSpots = CHECKIN_SPOTS.filter((s) => plannedSpotIds.includes(s.id))
    const primarySpot = chosenSpots[0]?.name ?? destInfo.bestSpotToday
    const secondSpot = chosenSpots[1]?.name ?? 'Đỉnh Gió & Cafe Hoàng Hôn'
    const thirdSpot = chosenSpots[2]?.name ?? 'Đồi Chè Shan Tuyết Cổ Thụ'

    const days = [
      {
        day: 'Đêm 0 → Ngày 1',
        title: `Săn mây sớm & chạm đỉnh ${destInfo.name}`,
        timeline: [
          { time: '21:00', text: `Xuất phát bằng xe cabin đêm từ ${planCity} (ngủ trọn giấc trên xe).` },
          { time: '05:30', text: `Có mặt tại ${destInfo.name}, gửi đồ & săn bình minh tại ${primarySpot}.` },
          { time: '11:30', text: 'Nhận phòng nghỉ ngơi, ăn trưa cơm bản địa & thưởng trà nóng.' },
          { time: '15:30', text: `Chạy xe ngắm nắng chiều & đón hoàng hôn tại ${secondSpot}.` },
          { time: '19:00', text: 'Quây quần ăn lẩu gà đen H’Mông & đồ nướng than hoa giữa sương lạnh.' },
        ],
      },
      {
        day: 'Ngày 2',
        title: `Khám phá bản sâu & cafe giữa biển mây`,
        timeline: [
          { time: '06:00', text: 'Mở rèm săn mây ngay tại ban công homestay, nhâm nhi cafe pha phin.' },
          { time: '08:30', text: `Khởi hành khám phá ${thirdSpot} và mua đặc sản vùng cao.` },
          { time: '12:00', text: 'Trả phòng, ăn trưa nhẹ tại trung tâm bản.' },
          {
            time: planDays === 2 ? '13:30' : '15:00',
            text:
              planDays === 2
                ? `Lên xe trung chuyển → xe cabin về lại ${planCity} (~21:00 có mặt).`
                : 'Chiều thong thả ngắm thung lũng, đốt lửa trại & ngắm bầu trời sao đêm.',
          },
        ],
      },
    ]

    if (planDays >= 3) {
      days.push({
        day: 'Ngày 3',
        title: 'Sống chậm giữa đại ngàn & trở về',
        timeline: [
          { time: '06:30', text: 'Đón nắng sớm tại điểm cao nhất vùng, chụp bộ ảnh sáng trong trẻo.' },
          { time: '09:30', text: 'Ghé phiên chợ bản địa hoặc đồi trà cổ thụ thưởng thức trà đầu mùa.' },
          { time: '13:30', text: `Khởi hành về ${planCity} bằng xe cabin khứ hồi, kết thúc hành trình.` },
        ],
      })
    }

    if (planDays === 4) {
      days.splice(2, 0, {
        day: 'Ngày 3 (Mở rộng)',
        title: 'Chinh phục cung đường đèo hoang sơ',
        timeline: [
          { time: '07:30', text: 'Trekking nhẹ cùng guide địa phương qua rừng nguyên sinh phủ rêu.' },
          { time: '12:30', text: 'Picnic trưa giữa đồi cỏ cao và thưởng trà rừng.' },
          { time: '17:30', text: 'Tắm lá thuốc người Dao đỏ hồi phục năng lượng sau ngày đi bộ.' },
        ],
      })
      days[3].day = 'Ngày 4'
    }

    return days
  }, [destInfo, planCity, planDays, plannedSpotIds])

  return (
    <section
      id="explore-tools"
      className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-10"
    >
      {/* Header & Mode Switcher */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">
            Bản đồ săn mây &amp; Lập lịch trình
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-[15px]">
            Chạm từng tọa độ trên bản đồ địa hình để xem giờ vàng săn mây, rồi dự toán ngân sách &amp; lịch trình tự động chỉ trong 10 giây.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Công cụ khám phá vùng cao"
          className="inline-flex self-start rounded-full border border-forest-900/12 bg-white p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'map'}
            onClick={() => onChangeTool('map')}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors ${
              activeTool === 'map'
                ? 'bg-forest-800 text-white'
                : 'text-ink-muted hover:text-forest-800'
            }`}
          >
            <Map className="h-4 w-4" aria-hidden="true" />
            <span>Bản đồ check-in</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === 'planner'}
            onClick={() => onChangeTool('planner')}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors ${
              activeTool === 'planner'
                ? 'bg-forest-800 text-white'
                : 'text-ink-muted hover:text-forest-800'
            }`}
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Tính chi phí &amp; Lịch trình</span>
            <span className="tabular-nums rounded-full bg-sunset-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
              {plannedSpotIds.length}
            </span>
          </button>
        </div>
      </div>

      {/* PANEL 1: INTERACTIVE TOPOGRAPHIC CLOUD MAP */}
      {activeTool === 'map' && (
        <div className="bm-scroll-reveal mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
          {/* Stylized Topographic Elevation SVG Map */}
          <div className="relative overflow-hidden rounded-[26px] border border-forest-900/12 bg-gradient-to-br from-[#103224] via-[#15412f] to-[#0c261c] p-5 text-white shadow-[0_18px_46px_rgba(16,42,30,0.16)] sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-sunrise" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold tracking-wider text-forest-100 uppercase">
                  TÂY BẮC · ĐỊA HÌNH SĂN MÂY 1.400M – 2.865M
                </span>
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-sunrise">
                Bấm từng ghim tọa độ
              </span>
            </div>

            {/* Interactive Map Stage */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#0b2319]">
              {/* Topographic Contour Lines & Highland Trails SVG */}
              <svg
                viewBox="0 0 800 500"
                className="h-full w-full"
                aria-hidden="true"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <radialGradient id="cloudSeaGlow1" cx="28%" cy="38%" r="36%">
                    <stop offset="0%" stopColor="#8cc9a6" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#8cc9a6" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="cloudSeaGlow2" cx="72%" cy="42%" r="38%">
                    <stop offset="0%" stopColor="#f8c663" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#f8c663" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="800" height="500" fill="#0b2319" />
                <rect width="800" height="500" fill="url(#cloudSeaGlow1)" />
                <rect width="800" height="500" fill="url(#cloudSeaGlow2)" />

                {/* Topographic Elevation Contours */}
                <g fill="none" stroke="#56a97d" strokeOpacity="0.22" strokeWidth="1.2">
                  <path d="M-20,380 Q150,280 280,330 T580,290 T830,360" />
                  <path d="M-20,310 Q140,210 290,260 T570,215 T830,295" />
                  <path d="M-20,240 Q130,140 270,190 T560,145 T830,220" />
                  <path d="M40,460 Q220,360 400,410 T760,370" />
                  <path d="M80,150 Q210,70 360,120 T670,95 T810,145" />
                  <ellipse cx="220" cy="210" rx="120" ry="72" />
                  <ellipse cx="220" cy="210" rx="78" ry="44" />
                  <ellipse cx="590" cy="200" rx="135" ry="78" />
                  <ellipse cx="590" cy="200" rx="85" ry="46" />
                </g>

                {/* Scenic Animated Connecting Route Trail */}
                <path
                  d="M176,140 C230,175 265,205 304,220 C275,260 250,300 232,330 C300,325 340,310 376,295 C415,230 432,165 448,130 C495,180 520,235 544,270 C590,235 628,195 656,170"
                  fill="none"
                  stroke="#f8c663"
                  strokeOpacity="0.62"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                  className="bm-route-flow"
                />

                {/* Grid Coordinates */}
                <g fill="#8cc9a6" fillOpacity="0.45" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  <text x="18" y="26">23°16′N</text>
                  <text x="18" y="254">22°05′N</text>
                  <text x="18" y="482">21°16′N</text>
                  <text x="728" y="482">105°21′E</text>
                </g>
              </svg>

              {/* Interactive Spot Pins */}
              {CHECKIN_SPOTS.map((spot) => {
                const isSelected = spot.id === selectedSpot.id
                const isPlanned = plannedSpotIds.includes(spot.id)
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedSpotId(spot.id)}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    aria-label={`${spot.name}, độ cao ${spot.altitude}, xác suất mây ${spot.cloudScore}%`}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 focus-visible:z-30"
                  >
                    <span
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-md transition-transform ${
                        isSelected
                          ? 'z-20 scale-105 border-white bg-sunset-500 text-white'
                          : isPlanned
                            ? 'border-sunrise/80 bg-forest-800/95 text-sunrise hover:scale-105'
                            : 'border-white/30 bg-forest-night/85 text-white hover:scale-105 hover:bg-forest-700'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          isSelected ? 'bm-beacon-dot bg-white' : 'bg-sunrise'
                        }`}
                      />
                      <span className="hidden sm:inline">{spot.name.split(' & ')[0]}</span>
                      <span className="sm:hidden">{spot.altitude}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Bottom Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-forest-200">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-sunset-500" />
                  Đang xem
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-sunrise bg-forest-800" />
                  Đã thêm vào lịch trình ({plannedSpotIds.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => onChangeTool('planner')}
                className="inline-flex min-h-[36px] items-center rounded-lg px-2 font-bold text-sunrise underline-offset-4 hover:underline"
              >
                Mở lịch trình của bạn →
              </button>
            </div>
          </div>

          {/* Right: 3D Tilt Selected Spot Inspector Card */}
          <Tilt3D maxTilt={4.5} className="flex flex-col rounded-[26px]">
            <div className="flex h-full flex-col overflow-hidden rounded-[26px] border border-forest-900/10 bg-white shadow-[0_12px_34px_rgba(16,42,30,0.08)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-forest-900">
              <img
                src={selectedSpot.image}
                alt={selectedSpot.name}
                loading="lazy"
                width={640}
                height={400}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="tabular-nums rounded-full border border-white/15 bg-forest-night px-3 py-1 font-mono text-xs font-bold text-white shadow-sm">
                  {selectedSpot.altitude}
                </span>
                <span className="rounded-full bg-sunset-500 px-3 py-1 text-xs font-bold text-white">
                  {selectedSpot.difficulty}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xl font-extrabold text-ink">{selectedSpot.name}</h3>
                <span className="tabular-nums inline-flex shrink-0 items-center gap-1 rounded-full bg-forest-50 px-2.5 py-1 text-xs font-extrabold text-forest-700">
                  <CloudSun className="h-3.5 w-3.5 text-sunset-600" aria-hidden="true" />
                  Mây {selectedSpot.cloudScore}%
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {selectedSpot.summary}
              </p>

              {/* Key Coordinates & Golden Hour Metrics */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl bg-cloud p-3.5 text-xs">
                <div>
                  <div className="flex items-center gap-1 text-ink-muted">
                    <Clock className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                    <span>Giờ vàng đẹp nhất</span>
                  </div>
                  <div className="tabular-nums mt-0.5 font-mono font-bold text-ink">
                    {selectedSpot.bestTime}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-ink-muted">
                    <Mountain className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                    <span>Khoảng cách</span>
                  </div>
                  <div className="mt-0.5 font-bold text-ink">{selectedSpot.distanceFromCenter}</div>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-forest-200/80 bg-forest-50/70 p-3 text-xs leading-relaxed text-forest-900">
                <strong>Mẹo bản địa:</strong> {selectedSpot.tips}
              </div>

              <div className="mt-auto flex flex-wrap gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => toggleSpotInPlan(selectedSpot.id)}
                  className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${
                    plannedSpotIds.includes(selectedSpot.id)
                      ? 'bg-forest-100 text-forest-800 hover:bg-forest-200'
                      : 'bg-forest-800 text-white hover:bg-forest-700'
                  }`}
                >
                  {plannedSpotIds.includes(selectedSpot.id) ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Đã trong lịch trình</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Thêm vào lịch trình</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onChangeTool('planner')}
                  className="bm-cta-sheen inline-flex min-h-[44px] items-center justify-center rounded-full bg-sunset-500 px-5 text-sm font-bold text-white transition-colors hover:bg-sunset-600"
                >
                  Tính chi phí
                </button>
              </div>
            </div>
            </div>
          </Tilt3D>
        </div>
      )}

      {/* PANEL 2: SMART ITINERARY & BUDGET ESTIMATOR */}
      {activeTool === 'planner' && (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.25fr]">
          {/* Left: Configuration Controls + Cost Breakdown */}
          <div className="flex flex-col gap-4 rounded-[26px] border border-forest-900/10 bg-white p-5 shadow-[0_12px_34px_rgba(16,42,30,0.06)] sm:p-6">
            <h3 className="text-lg font-extrabold text-ink">
              Tùy chỉnh chuyến đi của bạn
            </h3>

            {/* Destination & Pickup City */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="plan-dest" className="block text-xs font-semibold text-ink-muted">
                  Điểm đến vùng cao
                </label>
                <select
                  id="plan-dest"
                  value={planDest}
                  onChange={(e) => setPlanDestOverride(e.target.value as DestinationId)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-forest-900/15 bg-cloud px-3 text-sm font-bold text-ink"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} · {d.province}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="plan-city" className="block text-xs font-semibold text-ink-muted">
                  Xuất phát từ
                </label>
                <select
                  id="plan-city"
                  value={planCity}
                  onChange={(e) => setPlanCityOverride(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-forest-900/15 bg-cloud px-3 text-sm font-bold text-ink"
                >
                  {PICKUP_FARES.map((f) => (
                    <option key={f.city} value={f.city}>
                      {f.city} ({f.roundTripK}k)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Duration & Group Size */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-semibold text-ink-muted">Thời lượng</span>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {([2, 3, 4] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setPlanDays(d)}
                      aria-pressed={planDays === d}
                      className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors ${
                        planDays === d
                          ? 'bg-forest-800 text-white'
                          : 'border border-forest-900/12 bg-cloud text-ink hover:bg-forest-50'
                      }`}
                    >
                      {d}N{d - 1}Đ
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="plan-guests"
                  className="flex items-center justify-between text-xs font-semibold text-ink-muted"
                >
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                    Số người đi
                  </span>
                  <span className="tabular-nums font-mono font-bold text-forest-800">
                    {planGuests} người
                  </span>
                </label>
                <input
                  id="plan-guests"
                  type="range"
                  min={1}
                  max={10}
                  value={planGuests}
                  onChange={(e) => setPlanGuests(Number(e.target.value))}
                  className="mt-3 w-full cursor-pointer"
                />
              </div>
            </div>

            {/* Stay Tier Radios */}
            <fieldset>
              <legend className="text-xs font-semibold text-ink-muted">
                Phong cách lưu trú
              </legend>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {STAY_TIERS.map((tier) => {
                  const active = planTier === tier.id
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setPlanTier(tier.id)}
                      aria-pressed={active}
                      className={`rounded-xl border p-2.5 text-left transition-colors ${
                        active
                          ? 'border-forest-700 bg-forest-50 text-forest-900'
                          : 'border-forest-900/10 bg-cloud/60 text-ink hover:bg-forest-50/50'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{tier.label}</div>
                      <div className="mt-0.5 text-[11px] text-ink-muted">{tier.desc}</div>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Motorbike Toggle */}
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-forest-900/10 bg-cloud/75 px-3.5 py-2.5 text-sm">
              <span className="font-semibold text-ink">Thuê xe máy tự lái (chia 2 người/xe)</span>
              <input
                type="checkbox"
                checked={includeMotorbike}
                onChange={(e) => setIncludeMotorbike(e.target.checked)}
                className="h-5 w-5 rounded"
              />
            </label>

            {/* Live Cost Breakdown Box (Parchment Warmth) */}
            <div className="rounded-2xl bg-parchment p-4 text-ink">
              <div className="flex items-baseline justify-between gap-2 border-b border-forest-900/10 pb-3">
                <div>
                  <div className="text-xs font-bold tracking-wide text-ink-muted uppercase">
                    Dự toán mỗi người
                  </div>
                  <div className="tabular-nums mt-0.5 text-3xl font-black text-forest-800">
                    {formatVnd(budget.perPerson)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-ink-muted">
                    Tổng nhóm {planGuests} người
                  </div>
                  <div className="tabular-nums font-mono text-base font-extrabold text-sunset-600">
                    {formatVnd(budget.groupTotal)}
                  </div>
                </div>
              </div>

              <dl className="mt-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Xe cabin khứ hồi ({planCity})</dt>
                  <dd className="tabular-nums font-mono font-bold">{formatVnd(budget.cabinPerPerson)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">
                    {budget.tierLabel} ({budget.nights} đêm)
                  </dt>
                  <dd className="tabular-nums font-mono font-bold">{formatVnd(budget.stayPerPerson)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">
                    {includeMotorbike ? 'Thuê xe máy + xăng' : 'Xe ôm trung chuyển'}
                  </dt>
                  <dd className="tabular-nums font-mono font-bold">
                    {formatVnd(budget.motorbikePerPerson)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Ăn uống đặc sản &amp; cafe ({planDays} ngày)</dt>
                  <dd className="tabular-nums font-mono font-bold">
                    {formatVnd(budget.foodAndEntryPerPerson)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() =>
                  onBookPlannedTrip({
                    destinationId: planDest,
                    days: planDays,
                    guests: planGuests,
                    pickupCity: planCity,
                    styleLabel: budget.tierLabel,
                    estimatedPerPerson: budget.perPerson,
                    spots: CHECKIN_SPOTS.filter((s) => plannedSpotIds.includes(s.id)).map((s) => s.name),
                  })
                }
                className="bm-cta-sheen mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-sunset-500 px-5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-sunset-600"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Gửi yêu cầu đặt trọn lịch trình này</span>
              </button>
            </div>
          </div>

          {/* Right: Generated Day-by-Day Timed Itinerary */}
          <div className="rounded-[26px] border border-forest-900/10 bg-white p-5 shadow-[0_12px_34px_rgba(16,42,30,0.06)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-900/10 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-forest-700 uppercase">
                  <Route className="h-4 w-4 text-sunset-600" aria-hidden="true" />
                  <span>
                    Lịch trình gợi ý {planDays}N{planDays - 1}Đ · {destInfo.name}
                  </span>
                </div>
                <h3 className="mt-1 text-xl font-extrabold text-ink">
                  Khung giờ săn mây tối ưu theo thời tiết
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onChangeTool('map')}
                className="rounded-full border border-forest-700/25 bg-forest-50 px-3.5 py-1.5 text-xs font-bold text-forest-800 hover:bg-forest-100"
              >
                + Chọn thêm điểm trên bản đồ
              </button>
            </div>

            {/* Selected Check-in Pills */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {CHECKIN_SPOTS.filter((s) => plannedSpotIds.includes(s.id)).map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => toggleSpotInPlan(spot.id)}
                  title="Bấm để gỡ khỏi lịch trình"
                  className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-800 hover:bg-sunset-50 hover:text-sunset-700"
                >
                  <span>{spot.name}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>

            {/* Day Blocks */}
            <div className="mt-5 space-y-5">
              {generatedDays.map((block) => (
                <div
                  key={block.day}
                  className="rounded-2xl border border-forest-900/8 bg-cloud/65 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-forest-800 px-3 py-0.5 text-xs font-bold text-white">
                      {block.day}
                    </span>
                    <h4 className="text-sm font-extrabold text-ink">{block.title}</h4>
                  </div>

                  <ol className="mt-3 space-y-2.5">
                    {block.timeline.map((step) => (
                      <li key={`${block.day}-${step.time}`} className="flex gap-3 text-xs sm:text-sm">
                        <span className="tabular-nums w-12 shrink-0 font-mono font-bold text-forest-700">
                          {step.time}
                        </span>
                        <span className="text-ink-muted">{step.text}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
