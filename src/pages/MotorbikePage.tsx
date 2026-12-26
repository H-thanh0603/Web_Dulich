import { useState } from 'react'
import { Check, Gauge, Mountain, ShieldAlert, Wrench } from 'lucide-react'
import { BIKE_FARES, getOfferListing, type BookingListing } from '../data/booking'
import { formatVnd, type TravelListing } from '../data/travelData'

interface MotorbikePageProps {
  bikeListing?: TravelListing
  onBookBike: (listing: BookingListing) => void
}

const BIKE_SPECS: {
  id: 'wave' | 'pg1' | 'xr150'
  name: string
  subtitle: string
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
    ...BIKE_FARES.wave,
    subtitle: 'Xe số linh hoạt · Tiết kiệm xăng',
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
    ...BIKE_FARES.pg1,
    subtitle: 'Lốp gai bám sương · Gầm cao chụp ảnh đẹp',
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
    ...BIKE_FARES.xr150,
    subtitle: 'Phuộc hành trình dài · Chuyên trị off-road',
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
  const selectedOffer = bikeListing
    ? getOfferListing({ kind: 'bike', id: bikeListing.id, model: spec.id, quantity: qty, days }, [bikeListing])
    : null
  const totalPrice = selectedOffer ? selectedOffer.price * days * qty : null

  return (
    <div className="min-h-dvh bg-[#141614] pb-20 text-[#eeebe4]">
      {/* Matte Asphalt Showroom Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#171a18] pt-[98px] pb-14">
        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            {/* Left: Widescreen Editorial Photo */}
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#0e100f]">
              <img
                src={spec.image}
                alt={spec.name}
                width={960}
                height={716}
                className="h-full w-full object-cover transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/20 to-black/25"
              />

              {/* Top Spec Label */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-lg bg-black/70 px-3 py-1.5 font-mono text-[11px] font-medium text-sunrise backdrop-blur-xs">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{spec.engine} · Gầm {spec.clearance}</span>
              </div>

              {/* Bottom Overlay */}
              <div className="bm-glass-dark absolute inset-x-4 bottom-4 rounded-xl p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-base font-bold text-white">{spec.name}</div>
                    <p className="mt-0.5 text-xs text-white/75">{spec.bestFor}</p>
                  </div>
                  <div className="tabular-nums font-mono text-xl font-semibold text-sunrise">
                    {selectedOffer ? formatVnd(selectedOffer.price) : 'Chưa có giá'}
                    <span className="font-sans text-xs font-normal text-white/65">/ngày</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                  {spec.included.map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1 rounded-md bg-white/8 px-2.5 py-1 text-[11px] font-medium text-white/90"
                    >
                      <Check className="h-3 w-3 text-sunrise" aria-hidden="true" />
                      {perk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Bike Selector & Live Performance Bars */}
            <div className="flex flex-col">
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Thuê xe máy <span className="text-sunrise">chinh phục đèo mây</span>
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                Toàn bộ xe đời 2024–2025, kiểm tra phanh, lốp và nhông xích trước từng chuyến. Giao từ 04:00 sáng tận homestay.
              </p>

              {/* 3 Bike Class Selector Cards */}
              <div className="mt-5 space-y-2.5">
                {BIKE_SPECS.map((b) => {
                  const active = b.id === bikeClass
                  const price = bikeListing?.packages.find((item) => item.id === b.id)?.price
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBikeClass(b.id)}
                      aria-pressed={active}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-sunrise/65 bg-white/10 text-white'
                          : 'border-white/10 bg-[#1c201e] text-white/75 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-white">{b.name}</div>
                        <div className="text-xs text-white/60">{b.subtitle}</div>
                      </div>
                      <div className="tabular-nums shrink-0 text-right font-mono">
                        <div className="text-base font-semibold text-sunrise">
                          {price === undefined ? 'Chưa có giá' : formatVnd(price)}
                        </div>
                        <div className="text-[10px] text-white/55">/ngày · Gầm {b.clearance}</div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Telemetry Bars */}
              <div className="mt-5 rounded-xl border border-white/10 bg-[#121413] p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-sunrise">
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
                        <span className="text-white/80">{m.label}</span>
                        <span className="tabular-nums font-mono font-semibold text-sunrise">
                          {m.value}/100
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          style={{ width: `${m.value}%` }}
                          className="h-full rounded-full bg-sunset-500 transition-all duration-300"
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
          <div className="rounded-2xl border border-white/12 bg-[#1a1e1c] p-6">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-white">
              <Mountain className="h-5 w-5 text-sunrise" aria-hidden="true" />
              <span>Tính nhanh chi phí thuê xe</span>
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="bike-days" className="block text-xs font-medium text-white/75">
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
                <label htmlFor="bike-qty" className="block text-xs font-medium text-white/75">
                  Số lượng xe
                </label>
                <select
                  id="bike-qty"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#121514] px-3 text-sm font-semibold text-white"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} chiếc
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-baseline justify-between rounded-xl border border-white/12 bg-black/30 p-4">
              <div>
                <div className="text-xs font-semibold text-sunrise">{spec.name}</div>
                <div className="text-xs text-white/65">
                  Giao tận cửa homestay / bến xe cabin · Không giữ giấy tờ gốc
                </div>
              </div>
              <div className="tabular-nums font-mono text-2xl font-semibold text-white">
                {totalPrice === null ? 'Chưa có giá' : formatVnd(totalPrice)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => { if (selectedOffer) onBookBike(selectedOffer) }}
                  disabled={!selectedOffer}
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-sunset-500 text-sm font-semibold text-white transition-colors hover:bg-sunset-600"
            >
              Đặt giữ {qty} chiếc {spec.name} ngay
            </button>
          </div>

          {/* Safety Rules */}
          <div className="rounded-2xl border border-white/10 bg-[#1a1e1c] p-6">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-white">
              <ShieldAlert className="h-5 w-5 text-sunset-400" aria-hidden="true" />
              <span>Quy tắc chạy đèo vùng cao</span>
            </h2>
            <ul className="mt-4 space-y-2.5">
              {SAFETY_CHECKLIST.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 rounded-xl border border-white/8 bg-black/25 p-3.5 text-sm text-white/85"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sunrise" aria-hidden="true" />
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
