import { useState } from 'react'
import { Check, Gauge, Mountain, ShieldAlert, Wrench } from 'lucide-react'
import { formatVnd, type TravelListing } from '../data/travelData'

interface MotorbikePageProps {
  bikeListing: TravelListing
  onBookBike: (listing: TravelListing) => void
}

const BIKE_SPECS: {
  id: 'wave' | 'pg1' | 'xr150'
  name: string
  subtitle: string
  price: number
  torqueScore: number
  gripScore: number
  comfortScore: number
  bestFor: string
  clearance: string
  engine: string
  image: string
  included: string[]
}[] = [
  {
    id: 'wave',
    name: 'Honda Wave RSX 110cc',
    subtitle: 'Xe số linh hoạt · Tiết kiệm xăng',
    price: 180000,
    torqueScore: 76,
    gripScore: 78,
    comfortScore: 84,
    bestFor: 'Cung đường bê tông Tà Xùa, Mù Cang Chải, nhẹ và dễ kiểm soát cho người mới.',
    clearance: '135 mm',
    engine: '110cc · 4 số',
    image: '/images/exp-motorbike.webp',
    included: ['2 mũ 3/4 kính chắn sương', 'Áo mưa bộ + dây chằng', 'Giao tận cửa homestay'],
  },
  {
    id: 'pg1',
    name: 'Yamaha PG-1 Scrambler',
    subtitle: 'Lốp gai bám sương · Gầm cao chụp ảnh đẹp',
    price: 290000,
    torqueScore: 86,
    gripScore: 92,
    comfortScore: 90,
    bestFor: 'Đèo dốc Háng Đồng, Thảo Nguyên, Đồng Văn — cực bám đường sương ẩm và lên hình chất.',
    clearance: '190 mm',
    engine: '114cc · Scrambler',
    image: '/images/exp-motorbike.webp',
    included: ['Lốp gai bản địa mới thay', 'Giá đỡ điện thoại + USB', 'Cứu hộ đèo 24/7'],
  },
  {
    id: 'xr150',
    name: 'Honda XR150L Cào Cào',
    subtitle: 'Phuộc hành trình dài · Chuyên trị off-road',
    price: 480000,
    torqueScore: 96,
    gripScore: 97,
    comfortScore: 88,
    bestFor: 'Hà Giang Loop 3–4 ngày, xuyên rừng Y Tý – Ngải Thầu đường đá sỏi dốc gắt.',
    clearance: '245 mm',
    engine: '149cc · Côn tay 5 số',
    image: '/images/hero-hagiang.webp',
    included: ['Baga chở balo lớn', 'Đèn trợ sáng phá sương', 'Bảo dưỡng phanh trước chuyến'],
  },
]

const SAFETY_CHECKLIST = [
  'Kiểm tra độ ăn phanh đĩa trước & phanh cơ sau trước khi rời trung tâm.',
  'Luôn về số 2 hoặc số 1 khi đổ dốc dài > 10% — tuyệt đối không rà phanh liên tục.',
  'Đội mũ 3/4 có kính chắn gió chống sương mù bám mắt lúc 5h30 sáng.',
  'Giữ khoảng cách tối thiểu 30m khi chạy theo đoàn trong sương dày.',
]

export function MotorbikePage({ bikeListing, onBookBike }: MotorbikePageProps) {
  const [bikeClass, setBikeClass] = useState<'wave' | 'pg1' | 'xr150'>('pg1')
  const [days, setDays] = useState(2)
  const [qty, setQty] = useState(1)

  const spec = BIKE_SPECS.find((b) => b.id === bikeClass) ?? BIKE_SPECS[1]
  const totalPrice = spec.price * days * qty

  const handleReserve = () => {
    onBookBike({
      ...bikeListing,
      title: `Thuê ${spec.name} (${qty} xe · ${days} ngày)`,
      price: spec.price,
      packages: [
        {
          id: spec.id,
          name: `${spec.name} · ${qty} xe × ${days} ngày`,
          detail: `Tặng 2 mũ 3/4, áo mưa bộ, dây chằng đồ & cứu hộ đèo 24/7`,
          price: totalPrice,
        },
      ],
    })
  }

  return (
    <div className="min-h-dvh bg-[#111514] pb-20 text-[#edf2f0]">
      {/* Dark Asphalt Showroom Hero + Photographic Liquid Glass Telemetry Stage */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#171d1b] via-[#111514] to-[#111514] pt-[98px] pb-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 45% at 68% 24%, rgba(245, 158, 11, 0.16), transparent 65%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            {/* Left: Widescreen Editorial Photo + Floating Liquid Glass HUD */}
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[28px] border border-white/15 bg-[#0c0f0e] shadow-[0_26px_64px_rgba(0,0,0,0.55)]">
              <img
                src={spec.image}
                alt={spec.name}
                width={960}
                height={716}
                className="h-full w-full object-cover transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1110]/92 via-[#0d1110]/20 to-[#0d1110]/30"
              />

              {/* Top Liquid Glass Spec Pill */}
              <div className="bm-glass-dark absolute top-4 left-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold text-amber-300">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{spec.engine} · GẦM {spec.clearance}</span>
              </div>

              {/* Bottom Floating Liquid Glass Telemetry & Perks Overlay */}
              <div className="bm-glass-dark bm-liquid-sheen absolute inset-x-4 bottom-4 rounded-2xl p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-base font-extrabold text-white">{spec.name}</div>
                    <p className="mt-0.5 text-xs text-zinc-200/85">{spec.bestFor}</p>
                  </div>
                  <div className="tabular-nums font-mono text-xl font-black text-amber-400">
                    {formatVnd(spec.price)}
                    <span className="font-sans text-xs font-normal text-zinc-300">/ngày</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/12 pt-3">
                  {spec.included.map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      <Check className="h-3 w-3 text-amber-400" aria-hidden="true" />
                      {perk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Bike Selector & Live Performance Bars */}
            <div className="flex flex-col">
              <span className="bm-glass-pill inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] font-bold tracking-[0.16em] text-amber-300 uppercase">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GARA ĐỊA HÌNH · GIAO XE 04:00 SÁNG</span>
              </span>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Thuê xe máy <span className="text-amber-400">chinh phục đèo mây</span>
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                Toàn bộ xe đời 2024–2025, kiểm tra phanh, lốp và nhông xích trước từng chuyến. Chọn dòng xe phù hợp cung đường của bạn bên dưới.
              </p>

              {/* 3 Bike Class Selector Cards */}
              <div className="mt-5 space-y-2.5">
                {BIKE_SPECS.map((b) => {
                  const active = b.id === bikeClass
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBikeClass(b.id)}
                      aria-pressed={active}
                      className={`bm-spring-btn flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/14 text-white'
                          : 'border-white/10 bg-[#181e1c] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-extrabold text-white">{b.name}</div>
                        <div className="text-xs text-zinc-400">{b.subtitle}</div>
                      </div>
                      <div className="tabular-nums shrink-0 text-right font-mono">
                        <div className="text-base font-black text-amber-400">
                          {formatVnd(b.price)}
                        </div>
                        <div className="text-[10px] text-zinc-400">/ngày · Gầm {b.clearance}</div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Liquid Glass Telemetry Bars */}
              <div className="bm-glass-dark mt-5 rounded-2xl p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold text-amber-300 uppercase">
                  <Gauge className="h-4 w-4" aria-hidden="true" />
                  <span>Thông số thực chiến đèo dốc · {spec.name}</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  {[
                    { label: 'Lực kéo leo dốc 15%', value: spec.torqueScore },
                    { label: 'Độ bám đường sương ẩm', value: spec.gripScore },
                    { label: 'Độ êm chạy cung dài', value: spec.comfortScore },
                  ].map((m) => (
                    <div key={m.label}>
                      <div className="mb-1 flex justify-between">
                        <span className="text-zinc-200">{m.label}</span>
                        <span className="tabular-nums font-mono font-bold text-amber-300">
                          {m.value}/100
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          style={{ width: `${m.value}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-sunset-500 transition-all duration-300"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Instant Rental Calculator + Mountain Pass Safety Guide */}
      <section className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Rental Calculator */}
          <div className="bm-glass-dark bm-liquid-sheen rounded-[26px] p-6">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-white">
              <Mountain className="h-5 w-5 text-amber-400" aria-hidden="true" />
              <span>Tính nhanh chi phí thuê xe</span>
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="bike-days" className="block text-xs font-bold text-zinc-300">
                  Số ngày thuê ({days} ngày)
                </label>
                <input
                  id="bike-days"
                  type="range"
                  min={1}
                  max={7}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="mt-3 w-full cursor-pointer"
                />
              </div>
              <div>
                <label htmlFor="bike-qty" className="block text-xs font-bold text-zinc-300">
                  Số lượng xe
                </label>
                <select
                  id="bike-qty"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#101413] px-3 text-sm font-bold text-white"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} chiếc
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-baseline justify-between rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4">
              <div>
                <div className="text-xs font-semibold text-amber-200">{spec.name}</div>
                <div className="text-xs text-zinc-300">
                  Giao tận cửa homestay / bến xe cabin · Không giữ giấy tờ gốc
                </div>
              </div>
              <div className="tabular-nums font-mono text-2xl font-black text-amber-400">
                {formatVnd(totalPrice)}
              </div>
            </div>

            <button
              type="button"
              onClick={handleReserve}
              className="bm-cta-sheen bm-spring-btn mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-sunset-500 text-sm font-extrabold text-white hover:bg-sunset-600"
            >
              Đặt giữ {qty} chiếc {spec.name} ngay
            </button>
          </div>

          {/* Safety Rules */}
          <div className="rounded-[26px] border border-white/10 bg-[#171d1b] p-6">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-white">
              <ShieldAlert className="h-5 w-5 text-sunset-500" aria-hidden="true" />
              <span>Quy tắc vàng chạy đèo vùng cao</span>
            </h2>
            <ul className="mt-4 space-y-3">
              {SAFETY_CHECKLIST.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 rounded-2xl border border-white/8 bg-black/25 p-3.5 text-sm text-zinc-200"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
