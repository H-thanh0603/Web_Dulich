import { useMemo, useState } from 'react'
import { Flame, Heart, MapPin, Moon, Sun, Sunrise, Sunset } from 'lucide-react'
import {
  DESTINATIONS,
  formatVnd,
  type DestinationId,
  type TravelListing,
} from '../data/travelData'
import { Tilt3D } from '../components/Tilt3D'

interface HomestayPageProps {
  listings: TravelListing[]
  availability: Record<string, number> | null
  initialRegion: DestinationId | null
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
  availability,
  initialRegion,
  savedIds,
  onToggleSave,
  onSelectListing,
}: HomestayPageProps) {
  const [timeOfDay, setTimeOfDay] = useState<LightMood>('dawn')
  const [frameIdx, setFrameIdx] = useState(0)
  const [regionFilter, setRegionFilter] = useState<'all' | DestinationId>(initialRegion ?? 'all')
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
    <div className="min-h-dvh bg-cloud pb-20 text-ink">
      {/* Crisp Airy Architectural Hero */}
      <section className="relative overflow-hidden border-b border-rule bg-white pt-[96px] pb-12">
        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.95fr_1.2fr]">
            {/* Left Editorial Architecture Intro */}
            <div>
              <h1 className="text-3xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-5xl">
                Mở rèm là chạm <span className="text-sunset-500">biển mây trước hiên.</span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                Mỗi căn homestay và retreat đối tác đều được chọn lọc theo hướng đón mây Đông Nam, kính 2 lớp kín gió, đệm sưởi nhiệt và không gian gỗ mộc bản địa.
              </p>

              {/* Time-of-Day Photographic Mood Switcher */}
              <div className="mt-6">
                <div className="mb-2 text-xs font-semibold text-ink-muted">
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
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-forest-800 bg-forest-800 text-surface'
                            : 'border-rule bg-surface text-ink hover:bg-parchment'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-sunrise' : 'text-sunset-600'}`}
                          aria-hidden="true"
                        />
                        <span className="mt-1.5 text-xs font-semibold">{mood.label}</span>
                        <span
                          className={`tabular-nums font-mono text-[11px] ${
                            active ? 'text-white/75' : 'text-ink-muted'
                          }`}
                        >
                          {mood.hour}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 rounded-xl border border-rule bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
                  <strong className="font-semibold text-ink">{activeMood.label} ({activeMood.hour}):</strong>{' '}
                  {activeMood.note}
                </p>
              </div>
            </div>

            {/* Right: Architectural Photo Gallery */}
            <div className="flex flex-col gap-3">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-rule bg-forest-night">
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

                {/* Top Caption */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-lg bg-black/65 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-sunrise" />
                  <span>{activeFrame.caption}</span>
                </div>

                {/* Bottom Architectural Spec Bar */}
                <div className="bm-glass-dark absolute inset-x-4 bottom-4 grid grid-cols-3 divide-x divide-white/12 rounded-xl text-center text-xs text-white">
                  <div className="p-3">
                    <div className="text-[11px] text-white/70">Giữ ấm mùa đông</div>
                    <div className="mt-0.5 font-semibold">Đệm sưởi + Kính 2 lớp</div>
                  </div>
                  <div className="p-3">
                    <div className="text-[11px] text-white/70">Hướng ban công</div>
                    <div className="mt-0.5 font-semibold text-sunrise">Đông Nam đón mây</div>
                  </div>
                  <div className="p-3">
                    <div className="text-[11px] text-white/70">Đặc quyền phòng</div>
                    <div className="mt-0.5 font-semibold">Bồn gỗ &amp; Trà cổ thụ</div>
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
                      className={`group relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all ${
                        active
                          ? 'border-sunset-500'
                          : 'border-transparent opacity-75 hover:opacity-100'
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
        <div className="flex flex-col justify-between gap-4 border-b border-rule pb-5 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Bộ sưu tập Homestay &amp; Retreat vùng cao
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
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
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-sunset-500 font-semibold text-white'
                      : 'border border-rule bg-surface text-ink hover:bg-parchment'
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        </div>

        {/* Region Quick Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRegionFilter('all')}
            aria-pressed={regionFilter === 'all'}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              regionFilter === 'all'
                ? 'bg-forest-800 font-semibold text-surface'
                : 'text-ink-muted hover:bg-surface hover:text-ink'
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
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                regionFilter === d.id
                  ? 'bg-forest-800 font-semibold text-surface'
                  : 'text-ink-muted hover:bg-surface hover:text-ink'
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
              <Tilt3D key={stay.id} maxTilt={3} className="rounded-2xl">
                <article className="group grid h-full grid-cols-1 overflow-hidden rounded-2xl border border-rule bg-surface sm:grid-cols-[1.05fr_1fr]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-parchment sm:aspect-auto sm:h-full">
                    <img
                      src={stay.image}
                      alt={stay.title}
                      loading="lazy"
                      width={640}
                      height={480}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <span className="absolute top-3 left-3 rounded-md bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white">
                      {stay.categoryLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSave(stay.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Bỏ lưu ${stay.title}` : `Lưu ${stay.title}`}
                      className="bm-spring-pop absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-lg bg-surface/92 text-ink shadow-xs"
                    >
                      <Heart
                        className={`h-4 w-4 ${isSaved ? 'fill-sunset-500 text-sunset-500' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg leading-snug font-bold text-ink">
                        {stay.title}
                      </h3>
                      {availability?.[stay.id] !== undefined && (
                        <span className="shrink-0 rounded-md bg-parchment px-2 py-1 text-[11px] font-semibold text-ink">
                          {availability[stay.id] ? `Còn ${availability[stay.id]} phòng` : 'Hết phòng'}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-ink-muted">
                      <MapPin className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                      <span>{stay.location}</span>
                    </p>

                    <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                      {stay.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {stay.amenities.slice(0, 3).map((a) => (
                        <span
                          key={a}
                          className="inline-flex items-center gap-1 rounded-md bg-parchment px-2.5 py-1 text-[11px] font-medium text-ink"
                        >
                          <Flame className="h-3 w-3 text-sunset-600" aria-hidden="true" />
                          {a}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-end justify-between border-t border-rule pt-4 mt-4">
                      <div>
                        {stay.originalPrice && (
                          <div className="tabular-nums text-xs text-ink-muted/75 line-through">
                            {formatVnd(stay.originalPrice)}
                          </div>
                        )}
                        <div className="tabular-nums text-xl font-semibold text-ink">
                          {formatVnd(stay.price)}
                          <span className="text-xs font-normal text-ink-muted">{stay.unit}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectListing(stay)}
                        className="min-h-[40px] rounded-xl bg-sunset-500 px-4 text-xs font-semibold text-white transition-colors hover:bg-sunset-600"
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
