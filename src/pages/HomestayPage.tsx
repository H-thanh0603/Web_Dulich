import { useMemo, useState } from 'react'
import { Flame, Heart, MapPin, Moon, Sparkles, Star, Sun, Sunrise, Sunset } from 'lucide-react'
import {
  DESTINATIONS,
  formatVnd,
  type DestinationId,
  type TravelListing,
} from '../data/travelData'
import { Tilt3D } from '../components/Tilt3D'

interface HomestayPageProps {
  listings: TravelListing[]
  savedIds: string[]
  onToggleSave: (id: string) => void
  onSelectListing: (listing: TravelListing) => void
}

type LightMood = 'dawn' | 'noon' | 'sunset' | 'night'

const TIME_MOODS: {
  id: LightMood
  label: string
  hour: string
  imgFilter: string
  tintOverlay: string
  note: string
}[] = [
  {
    id: 'dawn',
    label: 'Bình minh',
    hour: '05:45',
    imgFilter: 'brightness(1.03) saturate(1.12) sepia(0.08)',
    tintOverlay: 'linear-gradient(180deg, rgba(251, 211, 141, 0.14), rgba(16, 42, 31, 0.42))',
    note: 'Biển mây tràn sát lan can gỗ, nắng sớm vàng nhạt chiếu thẳng qua ô kính lớn.',
  },
  {
    id: 'noon',
    label: 'Trưa trong',
    hour: '11:30',
    imgFilter: 'brightness(1.08) contrast(1.04) saturate(1.05)',
    tintOverlay: 'linear-gradient(180deg, rgba(224, 247, 250, 0.08), rgba(16, 42, 31, 0.35))',
    note: 'Tầm nhìn thoáng rộng 20km nhìn trọn các nếp núi xanh và thung lũng ruộng bậc thang.',
  },
  {
    id: 'sunset',
    label: 'Hoàng hôn',
    hour: '17:20',
    imgFilter: 'brightness(0.98) contrast(1.12) saturate(1.32) sepia(0.18)',
    tintOverlay: 'linear-gradient(180deg, rgba(234, 88, 12, 0.22), rgba(45, 22, 12, 0.48))',
    note: 'Mặt trời đỏ rực lặn xuống biển mây — giờ vàng ngâm bồn tắm gỗ ngoài hiên.',
  },
  {
    id: 'night',
    label: 'Đêm sao',
    hour: '21:00',
    imgFilter: 'brightness(0.68) contrast(1.18) saturate(0.9) hue-rotate(-10deg)',
    tintOverlay: 'linear-gradient(180deg, rgba(11, 28, 42, 0.38), rgba(8, 22, 18, 0.65))',
    note: 'Ánh đèn gỗ ấm áp bên trong căn bungalow, đệm sưởi điện ấm sực giữa trời lạnh 10°C.',
  },
]

const SHOWCASE_FRAMES = [
  { image: '/images/stay-cloud-villa.webp', caption: 'Bungalow kính 180° · Đỉnh Gió' },
  { image: '/images/stay-panorama-deck.webp', caption: 'Hiên gỗ & Bồn tắm lộ thiên' },
  { image: '/images/stay-retreat-garden.webp', caption: 'Đá Sương Retreat · Y Tý' },
  { image: '/images/stay-cloud-camp.webp', caption: 'Glamping Dome săn sao · Khau Phạ' },
]

const AMENITY_FILTERS = ['Tất cả', 'View biển mây', 'Đệm sưởi', 'Bồn tắm / Lò sưởi', 'Glamping']

export function HomestayPage({
  listings,
  savedIds,
  onToggleSave,
  onSelectListing,
}: HomestayPageProps) {
  const [timeOfDay, setTimeOfDay] = useState<LightMood>('dawn')
  const [frameIdx, setFrameIdx] = useState(0)
  const [regionFilter, setRegionFilter] = useState<'all' | DestinationId>('all')
  const [amenityFilter, setAmenityFilter] = useState('Tất cả')

  const activeMood = TIME_MOODS.find((m) => m.id === timeOfDay) ?? TIME_MOODS[0]
  const activeFrame = SHOWCASE_FRAMES[frameIdx] ?? SHOWCASE_FRAMES[0]

  const stays = useMemo(() => {
    return listings.filter((item) => {
      if (item.category !== 'homestay' && item.category !== 'combo') return false
      if (regionFilter !== 'all' && item.destination !== regionFilter) return false
      if (amenityFilter === 'Tất cả') return true
      const hay = `${item.title} ${item.description} ${item.fullDescription} ${item.amenities.join(' ')}`.toLowerCase()
      if (amenityFilter === 'View biển mây') return hay.includes('mây')
      if (amenityFilter === 'Đệm sưởi') return hay.includes('sưởi')
      if (amenityFilter === 'Bồn tắm / Lò sưởi') return hay.includes('bồn tắm') || hay.includes('lò sưởi')
      if (amenityFilter === 'Glamping') return hay.includes('glamping') || hay.includes('lều')
      return true
    })
  }, [listings, regionFilter, amenityFilter])

  return (
    <div className="min-h-dvh bg-[#f7f2ea] pb-20 text-[#221d18]">
      {/* Warm Cedar Linen & Liquid Glass Architectural Hero */}
      <section className="relative overflow-hidden border-b border-[#8c5a3c]/15 bg-gradient-to-b from-[#ede2d1] via-[#f7f2ea] to-[#f7f2ea] pt-[100px] pb-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 45% at 78% 28%, rgba(194, 84, 35, 0.10), transparent 65%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.95fr_1.2fr]">
            {/* Left Editorial Architecture Intro */}
            <div>
              <span className="bm-glass-warm inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] font-bold tracking-[0.16em] text-[#9e471c] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>KIẾN TRÚC GỖ · KÍNH TRÀN VIỀN 180°</span>
              </span>

              <h1 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-tight text-[#1e2d24] sm:text-5xl">
                Mở rèm là chạm <span className="text-[#c25423]">biển mây trước hiên.</span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#574d43] sm:text-base">
                Mỗi căn homestay và retreat đối tác đều được chọn lọc theo hướng đón mây Đông Nam, kính 2 lớp kín gió, đệm sưởi nhiệt và không gian gỗ mộc bản địa.
              </p>

              {/* Time-of-Day Photographic Mood Switcher */}
              <div className="mt-6">
                <div className="mb-2 text-xs font-bold tracking-wider text-[#6e5c4c] uppercase">
                  Xem sắc nắng vùng cao theo 4 khung giờ
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TIME_MOODS.map((mood) => {
                    const active = mood.id === timeOfDay
                    const Icon =
                      mood.id === 'dawn'
                        ? Sunrise
                        : mood.id === 'noon'
                          ? Sun
                          : mood.id === 'sunset'
                            ? Sunset
                            : Moon
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        onClick={() => setTimeOfDay(mood.id)}
                        aria-pressed={active}
                        className={`bm-spring-btn flex flex-col items-start rounded-2xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-[#1f4030] bg-[#1f4030] text-white shadow-sm'
                            : 'bm-glass-warm text-[#26201a] hover:bg-white'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#f8c663]' : 'text-[#c25423]'}`}
                          aria-hidden="true"
                        />
                        <span className="mt-1.5 text-xs font-extrabold">{mood.label}</span>
                        <span
                          className={`tabular-nums font-mono text-[11px] ${
                            active ? 'text-forest-200' : 'text-[#756657]'
                          }`}
                        >
                          {mood.hour}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="bm-glass-warm mt-3 rounded-2xl px-4 py-3 text-xs leading-relaxed text-[#4f4338]">
                  <strong className="text-[#9e471c]">{activeMood.label} ({activeMood.hour}):</strong>{' '}
                  {activeMood.note}
                </p>
              </div>
            </div>

            {/* Right: Cinematic Architectural Photo Gallery + Floating Liquid Glass HUD */}
            <div className="flex flex-col gap-3">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[28px] border border-white/80 bg-[#231d17] shadow-[0_24px_60px_rgba(48,34,20,0.18)]">
                <img
                  src={activeFrame.image}
                  alt={activeFrame.caption}
                  width={960}
                  height={716}
                  style={{ filter: activeMood.imgFilter }}
                  className="h-full w-full object-cover transition-[filter,transform] duration-500"
                />
                <div
                  aria-hidden="true"
                  style={{ background: activeMood.tintOverlay }}
                  className="pointer-events-none absolute inset-0 transition-all duration-500"
                />

                {/* Top Liquid Glass Caption Pill */}
                <div className="bm-glass-dark absolute top-4 left-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-white">
                  <span className="h-2 w-2 rounded-full bg-sunrise" />
                  <span>{activeFrame.caption}</span>
                </div>

                {/* Bottom Floating Liquid Glass Architectural Spec Bar */}
                <div className="bm-glass-dark bm-liquid-sheen absolute inset-x-4 bottom-4 grid grid-cols-3 divide-x divide-white/15 rounded-2xl text-center text-xs text-white">
                  <div className="p-3">
                    <div className="text-[11px] text-forest-200/85">Giữ ấm mùa đông</div>
                    <div className="mt-0.5 font-extrabold">Đệm sưởi + Kính 2 lớp</div>
                  </div>
                  <div className="p-3">
                    <div className="text-[11px] text-forest-200/85">Hướng ban công</div>
                    <div className="mt-0.5 font-extrabold text-sunrise">Đông Nam đón mây</div>
                  </div>
                  <div className="p-3">
                    <div className="text-[11px] text-forest-200/85">Đặc quyền phòng</div>
                    <div className="mt-0.5 font-extrabold">Bồn gỗ &amp; Trà cổ thụ</div>
                  </div>
                </div>
              </div>

              {/* Photo Gallery Switcher Strip */}
              <div className="grid grid-cols-4 gap-2.5">
                {SHOWCASE_FRAMES.map((fr, idx) => {
                  const active = idx === frameIdx
                  return (
                    <button
                      key={fr.caption}
                      type="button"
                      onClick={() => setFrameIdx(idx)}
                      aria-pressed={active}
                      className={`group relative aspect-[16/10] overflow-hidden rounded-2xl border-2 transition-all ${
                        active
                          ? 'border-[#c25423] shadow-md'
                          : 'border-white/80 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={fr.image}
                        alt={fr.caption}
                        loading="lazy"
                        width={240}
                        height={150}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Architectural Stays Catalogue */}
      <section className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-[#8c5a3c]/15 pb-5 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1e2d24] sm:text-3xl">
              Bộ sưu tập Homestay &amp; Retreat vùng cao
            </h2>
            <p className="mt-1 text-sm text-[#5f5246]">
              Lọc theo vùng cao hoặc tiện nghi sưởi ấm, bồn tắm lộ thiên, view biển mây trực diện.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {AMENITY_FILTERS.map((tag) => {
              const active = amenityFilter === tag
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setAmenityFilter(tag)}
                  aria-pressed={active}
                  className={`bm-spring-btn min-h-[38px] rounded-full px-3.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#c25423] text-white'
                      : 'border border-[#8c5a3c]/20 bg-white text-[#352b22] hover:bg-[#fff5ec]'
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        </div>

        {/* Region Quick Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRegionFilter('all')}
            aria-pressed={regionFilter === 'all'}
            className={`bm-spring-btn rounded-full px-3.5 py-1.5 text-xs font-bold ${
              regionFilter === 'all'
                ? 'bg-[#1f4030] text-white'
                : 'bg-white/80 text-[#574a3e] hover:bg-white'
            }`}
          >
            Tất cả vùng
          </button>
          {DESTINATIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setRegionFilter(d.id)}
              aria-pressed={regionFilter === d.id}
              className={`bm-spring-btn rounded-full px-3.5 py-1.5 text-xs font-bold ${
                regionFilter === d.id
                  ? 'bg-[#1f4030] text-white'
                  : 'bg-white/80 text-[#574a3e] hover:bg-white'
              }`}
            >
              {d.name} · {d.province}
            </button>
          ))}
        </div>

        {/* Architectural Wide 2-Column Editorial Cards */}
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
          {stays.map((stay) => {
            const isSaved = savedIds.includes(stay.id)
            return (
              <Tilt3D key={stay.id} maxTilt={4} className="rounded-[26px]">
                <article className="group grid h-full grid-cols-1 overflow-hidden rounded-[26px] border border-[#8c5a3c]/16 bg-white shadow-[0_10px_30px_rgba(48,34,20,0.06)] sm:grid-cols-[1.05fr_1fr]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e7dfd3] sm:aspect-auto sm:h-full">
                    <img
                      src={stay.image}
                      alt={stay.title}
                      loading="lazy"
                      width={640}
                      height={480}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <span className="bm-glass-dark absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold text-white">
                      {stay.categoryLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSave(stay.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Bỏ lưu ${stay.title}` : `Lưu ${stay.title}`}
                      className="bm-spring-pop absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#221d18] shadow-xs"
                    >
                      <Heart
                        className={`h-4 w-4 ${isSaved ? 'fill-[#c25423] text-[#c25423]' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg leading-snug font-extrabold text-[#1e2d24]">
                        {stay.title}
                      </h3>
                      <span className="tabular-nums inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#fff4ec] px-2 py-0.5 text-xs font-extrabold text-[#b44c1d]">
                        <Star className="h-3.5 w-3.5 fill-[#ea580c] text-[#ea580c]" aria-hidden="true" />
                        {stay.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#6e5e50]">
                      <MapPin className="h-3.5 w-3.5 text-[#c25423]" aria-hidden="true" />
                      <span>{stay.location}</span>
                    </p>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#574d43]">
                      {stay.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {stay.amenities.slice(0, 3).map((a) => (
                        <span
                          key={a}
                          className="inline-flex items-center gap-1 rounded-full bg-[#f7f2ea] px-2.5 py-1 text-[11px] font-semibold text-[#3f352c]"
                        >
                          <Flame className="h-3 w-3 text-[#c25423]" aria-hidden="true" />
                          {a}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-end justify-between border-t border-[#8c5a3c]/12 pt-4 mt-4">
                      <div>
                        {stay.originalPrice && (
                          <div className="tabular-nums text-xs text-[#8e7e6f] line-through">
                            {formatVnd(stay.originalPrice)}
                          </div>
                        )}
                        <div className="tabular-nums text-xl font-black text-[#1f4030]">
                          {formatVnd(stay.price)}
                          <span className="text-xs font-medium text-[#6e5e50]">{stay.unit}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectListing(stay)}
                        className="bm-cta-sheen bm-spring-btn min-h-[40px] rounded-full bg-[#c25423] px-4 text-xs font-extrabold text-white hover:bg-[#a64419]"
                      >
                        Xem phòng &amp; Đặt
                      </button>
                    </div>
                  </div>
                </article>
              </Tilt3D>
            )
          })}
        </div>
      </section>
    </div>
  )
}
