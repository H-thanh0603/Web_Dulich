import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Bike,
  Bus,
  CloudSun,
  Compass,
  Home,
  MapPin,
  Mountain,
  PackageSearch,
  Search,
  Sparkles,
} from 'lucide-react'
import {
  CHECKIN_SPOTS,
  DESTINATIONS,
  formatVnd,
  type DestinationId,
  type TravelListing,
} from '../data/travelData'
import type { AppRoute } from './Navbar'
import { api } from '../data/api'
import { todayInVietnam } from '../data/booking'
import { fold, mergeIntent, parseIntent, rankListings, type Intent, type JevResult } from '../data/intent'
import { ModalDialog } from './ModalDialog'

interface CommandPaletteProps {
  catalogListings: TravelListing[]
  open: boolean
  onClose: () => void
  onNavigate: (route: AppRoute) => void
  onSelectDestination: (id: DestinationId) => void
  onSelectListing: (listing: TravelListing) => void
  onOpenWeather: () => void
  onOpenLookup: () => void
  onReplayCurtain: () => void
  onIntent: (intent: Intent, listing?: TravelListing) => void
}

interface PaletteEntry {
  id: string
  group: string
  title: string
  subtitle: string
  icon: typeof Compass
  run: () => void
}

const SERVICE_LABELS: Record<NonNullable<Intent['service']>, string> = {
  combo: 'Combo', cabin: 'Xe cabin', homestay: 'Homestay', motorbike: 'Thuê xe máy', tour: 'Tour', food: 'Ẩm thực',
}

function describeIntent({ service, destination, pickupCity, guests, checkIn, nights, maxPrice }: Intent) {
  return [
    service && SERVICE_LABELS[service],
    DESTINATIONS.find((d) => d.id === destination)?.name,
    pickupCity && `từ ${pickupCity}`,
    guests && `${guests} khách`,
    checkIn && `đi ${checkIn.split('-').reverse().join('/')}`,
    nights && `${nights} đêm`,
    maxPrice && `tối đa ${formatVnd(maxPrice)}`,
  ].filter(Boolean).join(' · ')
}

export function CommandPalette({
  catalogListings,
  open,
  onClose,
  onNavigate,
  onSelectDestination,
  onSelectListing,
  onOpenWeather,
  onOpenLookup,
  onReplayCurtain,
  onIntent,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const [jevAnswer, setJevAnswer] = useState<{ query: string; result: JevResult } | null>(null)
  const jev = jevAnswer?.query === query.trim() ? jevAnswer.result : null

  // Câu dài mới hỏi Jev, chờ khách ngừng gõ. Lỗi thì vẫn còn bộ luật tại chỗ.
  useEffect(() => {
    const q = query.trim()
    if (!open || q.length < 8 || !q.includes(' ')) return
    const timer = window.setTimeout(() => {
      void api.intent(q).then((result) => setJevAnswer({ query: q, result })).catch(() => {})
    }, 400)
    return () => window.clearTimeout(timer)
  }, [open, query])

  const entries = useMemo<PaletteEntry[]>(() => {
    const pages: PaletteEntry[] = [
      { id: 'p-home', group: 'Trang dịch vụ', title: 'Trang chủ BảnMây Travel', subtitle: 'Màn mở đầu vén mây & Tìm kiếm nhanh', icon: Sparkles, run: () => onNavigate('/') },
      { id: 'p-cabin', group: 'Trang dịch vụ', title: 'Xe Cabin Đêm & Chọn Khoang', subtitle: 'Nội thất khoang riêng · Chọn giường Tầng 1/2 · 12 tỉnh', icon: Bus, run: () => onNavigate('/xe-cabin') },
      { id: 'p-stay', group: 'Trang dịch vụ', title: 'Homestay View Mây', subtitle: 'Bungalow kính 180° · 4 khung giờ nắng · Lọc tiện nghi', icon: Home, run: () => onNavigate('/homestay') },
      { id: 'p-bike', group: 'Trang dịch vụ', title: 'Thuê Xe Máy Địa Hình', subtitle: 'Honda Wave · Yamaha PG-1 · XR150L · Thông số đèo dốc', icon: Bike, run: () => onNavigate('/thue-xe-may') },
      { id: 'p-map', group: 'Trang dịch vụ', title: 'Bản Đồ Biển Mây & Lập Lịch Trình', subtitle: 'Kéo độ cao mây 1.200–2.400m · Dự toán chi phí', icon: Mountain, run: () => onNavigate('/ban-do-may') },
      { id: 'p-journal', group: 'Trang dịch vụ', title: 'Cẩm Nang & Hành Trang', subtitle: 'Hướng la bàn 4 cung · Checklist đồ đi · Bài viết', icon: Compass, run: () => onNavigate('/cam-nang') },
    ]

    const tools: PaletteEntry[] = [
      { id: 't-weather', group: 'Tiện ích nhanh', title: 'Mô phỏng biển mây', subtitle: 'Xác suất mây, nhiệt độ, gió & bình minh', icon: CloudSun, run: onOpenWeather },
      { id: 't-lookup', group: 'Tiện ích nhanh', title: 'Tra cứu đơn đặt (Mã BM-...)', subtitle: 'Tra cứu bằng mã đơn và số điện thoại', icon: PackageSearch, run: onOpenLookup },
      { id: 't-curtain', group: 'Tiện ích nhanh', title: 'Phát lại màn mở đầu vén mây', subtitle: 'Chạy lại hiệu ứng mây phủ và tách mở', icon: Sparkles, run: onReplayCurtain },
    ]

    const dests: PaletteEntry[] = DESTINATIONS.map((d) => ({
      id: `d-${d.id}`,
      group: 'Chuyển vùng cao',
      title: `${d.name} · ${d.province}`,
      subtitle: `${d.coords} · Mô phỏng ${d.currentTemp}°C · Mây ${d.cloudIndex}%`,
      icon: MapPin,
      run: () => {
        onNavigate('/')
        onSelectDestination(d.id)
      },
    }))

    const listings: PaletteEntry[] = catalogListings.map((l) => ({
      id: `l-${l.id}`,
      group: 'Homestay, Combo & Dịch vụ',
      title: l.title,
      subtitle: `${l.location} · ${formatVnd(l.price)}${l.unit}`,
      icon: Home,
      run: () => onSelectListing(l),
    }))

    const spots: PaletteEntry[] = CHECKIN_SPOTS.slice(0, 5).map((s) => ({
      id: `s-${s.id}`,
      group: 'Tọa độ check-in',
      title: s.name,
      subtitle: `Độ cao ${s.altitude} · Giờ vàng ${s.bestTime} · Mây ${s.cloudScore}%`,
      icon: Mountain,
      run: () => onNavigate('/ban-do-may'),
    }))

    return [...pages, ...tools, ...dests, ...listings, ...spots]
  }, [catalogListings, onNavigate, onOpenLookup, onOpenWeather, onReplayCurtain, onSelectDestination, onSelectListing])

  const filtered = useMemo(() => {
    const q = fold(query.trim())
    if (!q) return entries.slice(0, 10)
    const textMatches = entries.filter((e) => fold(`${e.title}\n${e.subtitle}\n${e.group}`).includes(q))
    const intent = mergeIntent(parseIntent(query, todayInVietnam()), jev)

    if (jev && jev.view !== 'search') {
      const place = DESTINATIONS.find((d) => d.id === intent?.destination)
      const views = {
        weather: { title: `Xem biển mây${place ? ` ${place.name}` : ''}`, icon: CloudSun,
          run: () => { if (place) onSelectDestination(place.id); onOpenWeather() } },
        lookup: { title: 'Tra cứu đơn đặt của bạn', icon: PackageSearch, run: onOpenLookup },
        plan: { title: 'Lập lịch trình trên bản đồ mây', icon: Mountain, run: () => onNavigate('/ban-do-may') },
        guide: { title: 'Mở cẩm nang và hành trang', icon: Compass, run: () => onNavigate('/cam-nang') },
      }
      return [{ id: 'intent', group: 'Jev gợi ý', subtitle: 'Enter để mở', ...views[jev.view] }, ...textMatches]
    }
    if (!intent) return textMatches

    const matches = rankListings(catalogListings, intent, jev).map((l): PaletteEntry => ({
      id: `l-${l.id}`,
      group: 'Khớp ý bạn',
      title: l.title,
      subtitle: `${l.location} · ${formatVnd(l.price)}${l.unit}`,
      icon: Home,
      run: () => onIntent(intent, l),
    }))
    const card: PaletteEntry = {
      id: 'intent',
      group: `${jev ? 'Jev · ' : ''}${matches.length ? `${matches.length} dịch vụ khớp bên dưới` : 'Đặt bộ lọc theo câu bạn gõ'}`,
      title: describeIntent(intent) || 'Dịch vụ hợp ý bạn',
      subtitle: 'Enter để áp dụng',
      icon: Sparkles,
      run: () => onIntent(intent),
    }
    const shown = new Set(matches.map((e) => e.id))
    return [card, ...matches, ...textMatches.filter((e) => !shown.has(e.id))]
  }, [entries, query, catalogListings, onIntent, jev, onNavigate, onSelectDestination, onOpenWeather, onOpenLookup])

  const clampedIdx = Math.min(activeIndex, Math.max(0, filtered.length - 1))

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const execute = (entry: PaletteEntry | undefined) => {
    if (!entry) return
    onClose()
    entry.run()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Respect IME text composition before handling Enter (modern-web-guidance: forms)
    if (e.nativeEvent.isComposing) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      execute(filtered[clampedIdx])
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Tìm nhanh toàn trang"
      subtitle="Dùng ↑ ↓ và Enter để nhảy ngay tới trang dịch vụ, homestay, tọa độ săn mây hoặc tiện ích"
      headerBadge="LỆNH NHANH · CTRL / ⌘ + K"
      size="md"
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-forest-600"
          aria-hidden="true"
        />
        <label htmlFor="bm-cmd-input" className="sr-only">
          Tìm kiếm nhanh
        </label>
        <input
          ref={inputRef}
          id="bm-cmd-input"
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleKeyDown}
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Thử 'homestay tà xùa 2 người thứ 7 dưới 700k'"
          className="min-h-[48px] w-full rounded-2xl border border-forest-900/18 bg-cloud pr-4 pl-10 text-sm font-semibold text-ink focus:bg-white"
        />
      </div>

      <div className="mt-4 max-h-[52dvh] space-y-1.5 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="rounded-2xl bg-cloud p-6 text-center text-sm text-ink-muted">
            Không có kết quả cho &ldquo;{query}&rdquo;. Thử từ khóa khác như Tà Xùa, Homestay, Xe máy.
          </p>
        ) : (
          filtered.map((entry, idx) => {
            const Icon = entry.icon
            const selected = idx === clampedIdx
            return (
              <button
                key={entry.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => execute(entry)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
                  selected ? 'bg-forest-800 text-white' : 'bg-white text-ink hover:bg-forest-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      selected ? 'bg-white/15 text-sunrise' : 'bg-forest-50 text-forest-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">{entry.title}</span>
                    <span
                      className={`block truncate text-xs ${
                        selected ? 'text-forest-200' : 'text-ink-muted'
                      }`}
                    >
                      {entry.group} · {entry.subtitle}
                    </span>
                  </span>
                </span>
                <ArrowRight
                  className={`h-4 w-4 shrink-0 ${selected ? 'text-sunrise' : 'opacity-35'}`}
                  aria-hidden="true"
                />
              </button>
            )
          })
        )}
      </div>
    </ModalDialog>
  )
}
