import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import { ArrowUpRight, Bike, Bus, Compass, Home, Mountain } from 'lucide-react'
import { BookingSearchBar, type SearchFilters } from './components/BookingSearchBar'
import { AmbientPageClouds, CloudCurtainIntro } from './components/CloudAtmosphere'
import { ExploreToolsSection } from './components/ExploreToolsSection'
import { FogSpotlightReveal } from './components/FogSpotlightReveal'
import { Footer } from './components/Footer'
import { HeroSection } from './components/HeroSection'
import { JournalSection } from './components/JournalSection'
import { ListingsSection } from './components/ListingsSection'
import { Navbar, type AppRoute } from './components/Navbar'
import { NightCabinShowcase } from './components/NightCabinShowcase'
import { ReviewsSection } from './components/ReviewsSection'
import { Tilt3D } from './components/Tilt3D'
import { TravelFaqAccordion } from './components/TravelFaqAccordion'
import {
  DESTINATIONS,
  INITIAL_REVIEWS,
  JOURNAL_ARTICLES,
  SAMPLE_BOOKINGS,
  TRAVEL_LISTINGS,
  type BookingRecord,
  type DestinationId,
  type DestinationInfo,
  type JournalArticle,
  type PickupFare,
  type QUICK_LOOKUP_TAGS,
  type TravelerReview,
  type TravelListing,
} from './data/travelData'

// Code-split modals so they add 0 KB to the initial above-the-fold JS payload
const BookingModal = lazy(() =>
  import('./components/BookingModal').then((m) => ({ default: m.BookingModal })),
)
const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette })),
)
const WeatherRadarModal = lazy(() =>
  import('./components/WeatherRadarModal').then((m) => ({ default: m.WeatherRadarModal })),
)
const ArticleModal = lazy(() =>
  import('./components/UtilityModals').then((m) => ({ default: m.ArticleModal })),
)
const GuaranteeModal = lazy(() =>
  import('./components/UtilityModals').then((m) => ({ default: m.GuaranteeModal })),
)
const OrderLookupModal = lazy(() =>
  import('./components/UtilityModals').then((m) => ({ default: m.OrderLookupModal })),
)
const PhotoLightboxModal = lazy(() =>
  import('./components/UtilityModals').then((m) => ({ default: m.PhotoLightboxModal })),
)
const SubmitReviewModal = lazy(() =>
  import('./components/UtilityModals').then((m) => ({ default: m.SubmitReviewModal })),
)
const WishlistModal = lazy(() =>
  import('./components/UtilityModals').then((m) => ({ default: m.WishlistModal })),
)
const CabinPage = lazy(() =>
  import('./pages/CabinPage').then((m) => ({ default: m.CabinPage })),
)
const CloudMapPage = lazy(() =>
  import('./pages/CloudMapPage').then((m) => ({ default: m.CloudMapPage })),
)
const HomestayPage = lazy(() =>
  import('./pages/HomestayPage').then((m) => ({ default: m.HomestayPage })),
)
const JournalPage = lazy(() =>
  import('./pages/JournalPage').then((m) => ({ default: m.JournalPage })),
)
const MotorbikePage = lazy(() =>
  import('./pages/MotorbikePage').then((m) => ({ default: m.MotorbikePage })),
)
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
)

const STORAGE_KEYS = {
  bookings: 'banmay_bookings_v1',
  saved: 'banmay_saved_v1',
  reviews: 'banmay_reviews_v1',
  listings: 'banmay_listings_v1',
  destinations: 'banmay_destinations_v1',
}

const LEGACY_LOCAL_JPG_RE = /^(\/images\/[^/?#]+)\.jpe?g$/i

function migrateLocalImageUrl(url: string): string {
  return typeof url === 'string' ? url.replace(LEGACY_LOCAL_JPG_RE, '$1.webp') : url
}

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/xe-cabin',
  '/homestay',
  '/thue-xe-may',
  '/ban-do-may',
  '/cam-nang',
  '/admin',
]

function readRouteFromUrl(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return VALID_ROUTES.includes(path as AppRoute) ? (path as AppRoute) : '/'
}

function getDefaultDates() {
  const start = new Date()
  start.setDate(start.getDate() + 5)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  return { checkIn: fmt(start), checkOut: fmt(end) }
}

const PAGE_SHOWCASE_PORTALS: {
  route: AppRoute
  title: string
  badge: string
  desc: string
  image: string
  icon: typeof Bus
}[] = [
  {
    route: '/xe-cabin',
    title: 'Xe Cabin Đêm',
    badge: 'CHỌN KHOANG GIƯỜNG',
    desc: 'Nội thất khoang riêng có rèm, chọn trực tiếp giường Tầng 1/2 & bảng giá 12 tỉnh.',
    image: '/images/exp-night-cabin.webp',
    icon: Bus,
  },
  {
    route: '/homestay',
    title: 'Homestay View Mây',
    badge: '4 KHUNG GIỜ NẮNG',
    desc: 'Bộ sưu tập bungalow kính tràn viền, bồn tắm gỗ & đệm sưởi ấm áp giữa đại ngàn.',
    image: '/images/stay-cloud-villa.webp',
    icon: Home,
  },
  {
    route: '/thue-xe-may',
    title: 'Thuê Xe Máy Đèo',
    badge: 'PG-1 · WAVE · XR150',
    desc: 'So sánh lực kéo leo dốc, độ bám đường sương mù & tính phí giao xe tận homestay.',
    image: '/images/exp-motorbike.webp',
    icon: Bike,
  },
  {
    route: '/ban-do-may',
    title: 'Bản Đồ Biển Mây',
    badge: 'RADAR MỰC MÂY',
    desc: 'Mô phỏng độ cao biển mây 1.200–2.400m trên 8 tọa độ & lập lịch trình dự toán.',
    image: '/images/hero-taxua.webp',
    icon: Mountain,
  },
  {
    route: '/cam-nang',
    title: 'Cẩm Nang & Đồ Đi',
    badge: 'TẠP CHÍ · CHECKLIST',
    desc: 'Kinh nghiệm bản địa, hướng la bàn 4 cung đường & checklist hành trang săn mây.',
    image: '/images/exp-cafe-clouds.webp',
    icon: Compass,
  },
]

export default function App() {
  const defaultDates = useMemo(() => getDefaultDates(), [])

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() => readRouteFromUrl())
  const [lang, setLang] = useState<'vi' | 'en'>('vi')
  const [activeDestinationId, setActiveDestinationId] = useState<DestinationId>('taxua')
  const [curtainKey, setCurtainKey] = useState(1)
  const [cloudsPlaying, setCloudsPlaying] = useState(true)
  const [filters, setFilters] = useState<SearchFilters>({
    service: 'combo',
    pickupCity: 'Hà Nội',
    destination: 'taxua',
    tripSlot: 'night',
    checkIn: defaultDates.checkIn,
    checkOut: defaultDates.checkOut,
    guests: 2,
  })

  // Home listings filter state
  const [listingCategory, setListingCategory] = useState<'all' | TravelListing['category']>('all')
  const [listingDestFilter, setListingDestFilter] = useState<'all' | DestinationId>('all')
  const [exploreTool, setExploreTool] = useState<'map' | 'planner'>('map')

  // Persisted user state
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.saved)
      return raw ? (JSON.parse(raw) as string[]) : ['mayer-cloud-villa', 'combo-san-may-2n1d']
    } catch {
      return ['mayer-cloud-villa', 'combo-san-may-2n1d']
    }
  })

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.bookings)
      return raw ? (JSON.parse(raw) as BookingRecord[]) : SAMPLE_BOOKINGS
    } catch {
      return SAMPLE_BOOKINGS
    }
  })

  const [reviews, setReviews] = useState<TravelerReview[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.reviews)
      if (!raw) return INITIAL_REVIEWS
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return INITIAL_REVIEWS
      return (parsed as TravelerReview[]).map((r) => ({
        ...r,
        photos: Array.isArray(r.photos) ? r.photos.map(migrateLocalImageUrl) : [],
      }))
    } catch {
      return INITIAL_REVIEWS
    }
  })

  const [listings, setListings] = useState<TravelListing[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.listings)
      if (!raw) return TRAVEL_LISTINGS
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return TRAVEL_LISTINGS
      return (parsed as TravelListing[]).map((item) => ({
        ...item,
        image: migrateLocalImageUrl(item.image),
        gallery: Array.isArray(item.gallery) ? item.gallery.map(migrateLocalImageUrl) : [],
      }))
    } catch {
      return TRAVEL_LISTINGS
    }
  })

  const [destinations, setDestinations] = useState<DestinationInfo[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.destinations)
      if (!raw) return DESTINATIONS
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return DESTINATIONS
      return (parsed as DestinationInfo[]).map((dest) => ({
        ...dest,
        heroImage: migrateLocalImageUrl(dest.heroImage),
      }))
    } catch {
      return DESTINATIONS
    }
  })

  // Dialog states
  const [weatherOpen, setWeatherOpen] = useState(false)
  const [lookupOpen, setLookupOpen] = useState(false)
  const [lookupSeed, setLookupSeed] = useState('')
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [guaranteeOpen, setGuaranteeOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [selectedListing, setSelectedListing] = useState<TravelListing | null>(null)
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null)
  const [lightboxPhoto, setLightboxPhoto] = useState<{ url: string; caption: string } | null>(null)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(readRouteFromUrl())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((v) => !v)
      }
    }
    window.addEventListener('popstate', onPopState)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds))
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings))
    } catch {
      // ignore
    }
  }, [bookings])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews))
    } catch {
      // ignore
    }
  }, [reviews])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings))
    } catch {
      // ignore
    }
  }, [listings])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.destinations, JSON.stringify(destinations))
    } catch {
      // ignore
    }
  }, [destinations])

  // Scroll-entry IntersectionObserver fallback when native view() timeline is unavailable
  useEffect(() => {
    const supportsViewTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
    const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    if (supportsViewTimeline || !prefersMotion) return

    document.documentElement.classList.add('bm-io-ready')
    const nodes = document.querySelectorAll<HTMLElement>('.bm-scroll-reveal')
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-inview', 'true')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12 },
    )
    nodes.forEach((n) => observer.observe(n))
    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('bm-io-ready')
    }
  }, [currentRoute, listingCategory, listingDestFilter, exploreTool])

  const showToast = (msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur))
    }, 3400)
  }

  const navigateTo = (route: AppRoute) => {
    if (route === currentRoute) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const fromIdx = VALID_ROUTES.indexOf(currentRoute)
    const toIdx = VALID_ROUTES.indexOf(route)
    const direction = toIdx >= fromIdx ? 'forward' : 'backward'

    const commitRoute = () => {
      window.history.pushState({}, '', route)
      flushSync(() => setCurrentRoute(route))
      window.scrollTo({ top: 0, behavior: 'auto' })
    }

    // Directional SPA navigation transition (modern-web-guidance: directional-navigation-transitions)
    const doc = document as Document & {
      startViewTransition?: (
        cb: (() => void) | { update: () => void; types?: string[] },
      ) => unknown
    }
    if (typeof doc.startViewTransition === 'function') {
      try {
        doc.startViewTransition({ update: commitRoute, types: [direction] })
        return
      } catch {
        doc.startViewTransition(commitRoute)
        return
      }
    }
    commitRoute()
  }

  const activeDestination =
    destinations.find((d) => d.id === activeDestinationId) ?? destinations[0]

  const nights = useMemo(() => {
    if (!filters.checkIn || !filters.checkOut) return 1
    const diff = Math.round(
      (new Date(filters.checkOut).getTime() - new Date(filters.checkIn).getTime()) / 86400000,
    )
    return Math.max(1, diff)
  }, [filters.checkIn, filters.checkOut])

  const handleSelectDestination = (id: DestinationId) => {
    if (id !== activeDestinationId) {
      setActiveDestinationId(id)
      setFilters((prev) => ({ ...prev, destination: id }))
      setCurtainKey((k) => k + 1)
    }
  }

  const handleSearchSubmit = (next: SearchFilters) => {
    setFilters(next)
    setActiveDestinationId(next.destination)
    if (next.service === 'cabin') {
      navigateTo('/xe-cabin')
      showToast(`Đang mở trang Xe Cabin Đêm từ ${next.pickupCity}`)
      return
    }
    if (next.service === 'motorbike') {
      navigateTo('/thue-xe-may')
      showToast('Đang mở trang Thuê Xe Máy Đèo')
      return
    }
    if (next.service === 'homestay') {
      navigateTo('/homestay')
      showToast(`Đang mở bộ sưu tập Homestay ${DESTINATIONS.find((d) => d.id === next.destination)?.name ?? ''}`)
      return
    }
    setListingCategory(next.service)
    setListingDestFilter(next.destination)
    document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const destName = DESTINATIONS.find((d) => d.id === next.destination)?.name ?? ''
    showToast(`Đang hiển thị chỗ trống tại ${destName} (${nights} đêm · ${next.guests} khách)`)
  }

  const handleBookComboFromCabin = (fare: PickupFare) => {
    setFilters((prev) => ({ ...prev, pickupCity: fare.city }))
    const comboListing =
      TRAVEL_LISTINGS.find((l) => l.category === 'combo') ?? TRAVEL_LISTINGS[0]
    setSelectedListing({
      ...comboListing,
      title: `Combo Xe Cabin ${fare.city} ↔ ${activeDestination.name} 2N1Đ`,
      location: `${fare.city} ↔ ${activeDestination.name}`,
      price: fare.comboBaseK * 1000,
      packages: [
        {
          id: 'combo-city-std',
          name: `Combo Tiêu chuẩn từ ${fare.city} (2N1Đ)`,
          detail: `Xe cabin khứ hồi đón tại ${fare.pickupPoint} + Homestay kính trung tâm`,
          price: fare.comboBaseK * 1000,
        },
        {
          id: 'combo-city-bike',
          name: `Combo View Mây + Xe máy PG1/Wave từ ${fare.city}`,
          detail: 'Bao gồm thêm 2 ngày xe máy giao tận cửa + phòng Đỉnh Gió',
          price: (fare.comboBaseK + 290) * 1000,
        },
      ],
    })
  }

  const handleBookCabinPod = ({
    fare,
    pods,
    deck,
  }: {
    fare: PickupFare
    pods: string[]
    deck: 'lower' | 'upper'
    isCouplePod: boolean
  }) => {
    setFilters((prev) => ({ ...prev, pickupCity: fare.city, guests: pods.length }))
    const comboListing =
      TRAVEL_LISTINGS.find((l) => l.category === 'combo') ?? TRAVEL_LISTINGS[0]
    setSelectedListing({
      ...comboListing,
      id: `cabin-pods-${fare.city}-${pods.join('-')}`,
      title: `Vé Xe Cabin ${fare.city} ↔ ${activeDestination.name} (Khoang ${pods.join(', ')})`,
      location: `Đón ${fare.pickupPoint} · ${fare.departTime}`,
      category: 'combo',
      categoryLabel: 'Xe cabin đêm',
      image: '/images/exp-night-cabin.webp',
      gallery: ['/images/exp-night-cabin.webp', activeDestination.heroImage],
      price: fare.roundTripK * 1000,
      packages: [
        {
          id: 'pod-ticket',
          name: `Vé khứ hồi ${deck === 'lower' ? 'Tầng 1' : 'Tầng 2'} · Khoang ${pods.join(', ')}`,
          detail: `Xe cabin 22 phòng có rèm riêng + xe trung chuyển tận homestay`,
          price: fare.roundTripK * 1000,
        },
        {
          id: 'pod-combo',
          name: `Nâng cấp Combo Xe Cabin + 1 đêm Homestay kính`,
          detail: `Tiết kiệm so với đặt lẻ, giữ đúng khoang ${pods.join(', ')}`,
          price: fare.comboBaseK * 1000,
        },
      ],
    })
  }

  const handleBookPlannedTrip = (summary: {
    destinationId: DestinationId
    days: number
    guests: number
    pickupCity: string
    styleLabel: string
    estimatedPerPerson: number
    spots: string[]
  }) => {
    const dest = DESTINATIONS.find((d) => d.id === summary.destinationId) ?? DESTINATIONS[0]
    setFilters((prev) => ({
      ...prev,
      pickupCity: summary.pickupCity,
      guests: summary.guests,
      destination: summary.destinationId,
    }))
    setSelectedListing({
      id: `custom-plan-${summary.destinationId}`,
      title: `Lịch trình thiết kế riêng ${dest.name} ${summary.days}N${summary.days - 1}Đ`,
      destination: summary.destinationId,
      location: `${summary.pickupCity} ↔ ${dest.name}`,
      category: 'combo',
      categoryLabel: 'Lịch trình riêng',
      description: `Trọn gói theo lịch trình bạn tự thiết kế gồm ${summary.spots.length} điểm săn mây.`,
      fullDescription: `Lịch trình ${summary.days} ngày ${summary.days - 1} đêm xuất phát từ ${summary.pickupCity}, lưu trú hạng ${summary.styleLabel}. Điểm ghé đã chọn: ${summary.spots.join(', ')}.`,
      price: summary.estimatedPerPerson,
      unit: '/khách',
      rating: 5.0,
      reviewCount: 48,
      roomsLeft: 5,
      image: dest.heroImage,
      gallery: [dest.heroImage, '/images/stay-cloud-villa.webp', '/images/exp-cafe-clouds.webp'],
      amenities: [
        `Xe cabin khứ hồi từ ${summary.pickupCity}`,
        `${summary.styleLabel} (${summary.days - 1} đêm)`,
        'Bản đồ giờ vàng săn mây chi tiết',
        'Hỗ trợ 24/7 bởi điều phối bản địa',
      ],
      packages: [
        {
          id: 'plan-exact',
          name: `Trọn gói theo dự toán (${summary.days}N${summary.days - 1}Đ)`,
          detail: `${summary.styleLabel} + Xe cabin khứ hồi + Điểm ghé đã chọn`,
          price: summary.estimatedPerPerson,
        },
      ],
      coordinates: dest.coords,
    })
  }

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id)
      showToast(exists ? 'Đã bỏ khỏi danh sách lưu' : 'Đã lưu vào danh sách yêu thích')
      return exists ? prev.filter((item) => item !== id) : [id, ...prev]
    })
  }

  const handleQuickLookupAction = (action: (typeof QUICK_LOOKUP_TAGS)[number]['action']) => {
    if (action === 'weather') setWeatherOpen(true)
    else if (action === 'map') navigateTo('/ban-do-may')
    else if (action === 'planner') navigateTo('/ban-do-may')
    else if (action === 'cabin') navigateTo('/xe-cabin')
    else if (action === 'lookup') {
      setLookupSeed('')
      setLookupOpen(true)
    } else if (action === 'guarantee') {
      setGuaranteeOpen(true)
    }
  }

  const savedListings = useMemo(
    () => listings.filter((item) => savedIds.includes(item.id)),
    [savedIds, listings],
  )

  const bikeListing =
    listings.find((l) => l.category === 'motorbike') ?? listings[0]

  const handleUpdateDestinationWeather = (
    id: DestinationId,
    patch: {
      currentTemp?: number
      cloudIndex?: number
      bestSpotToday?: string
      day0CloudChance?: number
      day0Tip?: string
    },
  ) => {
    setDestinations((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d
        const nextForecast = d.forecast.map((day, i) => {
          if (i !== 0) return day
          return {
            ...day,
            cloudChance: patch.day0CloudChance ?? day.cloudChance,
            tip: patch.day0Tip ?? day.tip,
          }
        })
        return {
          ...d,
          currentTemp: patch.currentTemp ?? d.currentTemp,
          cloudIndex: patch.cloudIndex ?? d.cloudIndex,
          bestSpotToday: patch.bestSpotToday ?? d.bestSpotToday,
          forecast: nextForecast,
        }
      }),
    )
  }

  const handleResetAllData = () => {
    setBookings(SAMPLE_BOOKINGS)
    setListings(TRAVEL_LISTINGS)
    setDestinations(DESTINATIONS)
    setReviews(INITIAL_REVIEWS)
    showToast('Đã khôi phục toàn bộ dữ liệu mẫu mặc định')
  }

  return (
    <div className="alpine-canvas relative min-h-dvh text-ink">
      {/* Automatic 3-Phase Volumetric Opening Cloud Curtain */}
      <CloudCurtainIntro
        replayKey={curtainKey}
        destinationName={activeDestination.name}
        altitudeM={activeDestination.altitudeM}
      />

      {/* Ambient drifting highland cloud wisps on home canvas */}
      {currentRoute === '/' && <AmbientPageClouds playing={cloudsPlaying} />}

      <Navbar
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
        savedCount={savedIds.length}
        bookingCount={bookings.length}
        onOpenWeather={() => setWeatherOpen(true)}
        onOpenLookup={() => {
          setLookupSeed('')
          setLookupOpen(true)
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenGuarantee={() => setGuaranteeOpen(true)}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <main className="relative z-10">
        {currentRoute === '/' && (
          <>
            <HeroSection
              destinations={destinations}
              activeDestination={activeDestination}
              onSelectDestination={handleSelectDestination}
              onOpenWeather={() => setWeatherOpen(true)}
              onReplayCurtain={() => setCurtainKey((k) => k + 1)}
              curtainKey={curtainKey}
              cloudsPlaying={cloudsPlaying}
              onToggleClouds={() => setCloudsPlaying((v) => !v)}
              lang={lang}
            />

            <BookingSearchBar
              filters={filters}
              onChange={setFilters}
              onSubmitSearch={handleSearchSubmit}
            />

            {/* Dedicated Photographic + Liquid Glass Specialized Pages Portal Strip */}
            <section className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6 lg:px-10">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">
                    Khám phá 5 không gian dịch vụ chuyên biệt
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Mỗi trang mang bảng màu, bố cục kính Liquid Glass và bộ công cụ tương tác riêng.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {PAGE_SHOWCASE_PORTALS.map((portal) => {
                  const Icon = portal.icon
                  return (
                    <Tilt3D key={portal.route} maxTilt={5} className="rounded-[24px]">
                      <button
                        type="button"
                        onClick={() => navigateTo(portal.route)}
                        className="group relative flex h-[250px] w-full flex-col justify-between overflow-hidden rounded-[24px] border border-white/60 bg-forest-night p-3 text-left shadow-[0_14px_34px_rgba(16,42,30,0.12)]"
                      >
                        <img
                          src={portal.image}
                          alt={portal.title}
                          loading="lazy"
                          width={480}
                          height={360}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-forest-night/88 via-forest-night/25 to-forest-night/20"
                        />

                        {/* Top Liquid Glass Icon + Arrow */}
                        <div className="relative z-10 flex items-center justify-between">
                          <span className="bm-glass-pill flex h-9 w-9 items-center justify-center rounded-full text-sunrise">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="bm-glass-pill flex h-8 w-8 items-center justify-center rounded-full text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>

                        {/* Bottom Liquid Glass Info Slab */}
                        <div className="bm-glass-dark relative z-10 rounded-[18px] p-3 text-white">
                          <div className="font-mono text-[9.5px] font-bold tracking-wider text-sunrise uppercase">
                            {portal.badge}
                          </div>
                          <div className="mt-0.5 text-sm font-extrabold text-white">
                            {portal.title}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-forest-100/85">
                            {portal.desc}
                          </p>
                        </div>
                      </button>
                    </Tilt3D>
                  )
                })}
              </div>
            </section>

            <div className="bm-defer-section">
              <NightCabinShowcase
                destination={activeDestination}
                selectedCity={filters.pickupCity}
                onSelectCity={(city) => setFilters((prev) => ({ ...prev, pickupCity: city }))}
                onBookCombo={handleBookComboFromCabin}
                onJumpToCategory={(cat) =>
                  navigateTo(cat === 'homestay' ? '/homestay' : '/thue-xe-may')
                }
              />
            </div>

            <div className="bm-defer-section">
              <ListingsSection
                listings={listings}
                activeCategory={listingCategory}
                onCategoryChange={setListingCategory}
                activeDestinationFilter={listingDestFilter}
                onDestinationFilterChange={setListingDestFilter}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onSelectListing={setSelectedListing}
                nights={nights}
              />
            </div>

            <div className="bm-defer-section">
              <ExploreToolsSection
                activeTool={exploreTool}
                onChangeTool={setExploreTool}
                activeDestination={activeDestinationId}
                pickupCity={filters.pickupCity}
                onBookPlannedTrip={handleBookPlannedTrip}
              />
            </div>

            <div className="bm-defer-section">
              <FogSpotlightReveal
                activeDestinationId={activeDestinationId}
                onOpenWeather={() => setWeatherOpen(true)}
                onOpenCloudMap={() => navigateTo('/ban-do-may')}
              />
            </div>

            <div className="bm-defer-section">
              <ReviewsSection
                reviews={reviews}
                onOpenSubmitReview={() => setReviewOpen(true)}
                onOpenPhoto={(url, caption) => setLightboxPhoto({ url, caption })}
              />
            </div>

            <div className="bm-defer-section">
              <TravelFaqAccordion />
            </div>

            <div className="bm-defer-section">
              <JournalSection
                articles={JOURNAL_ARTICLES}
                onReadArticle={setSelectedArticle}
                onQuickAction={handleQuickLookupAction}
              />
            </div>
          </>
        )}

        <Suspense
          fallback={
            <div className="flex min-h-[75dvh] items-center justify-center bg-forest-night pt-[70px] text-sm font-bold text-sunrise">
              Đang tải không gian...
            </div>
          }
        >
          {currentRoute === '/xe-cabin' && (
            <CabinPage
              destination={activeDestination}
              selectedCity={filters.pickupCity}
              onSelectCity={(city) => setFilters((prev) => ({ ...prev, pickupCity: city }))}
              onBookCabinPod={handleBookCabinPod}
              onNavigate={(r) => navigateTo(r as AppRoute)}
            />
          )}

          {currentRoute === '/homestay' && (
            <HomestayPage
              listings={listings}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onSelectListing={setSelectedListing}
            />
          )}

          {currentRoute === '/thue-xe-may' && (
            <MotorbikePage
              bikeListing={bikeListing}
              onBookBike={setSelectedListing}
            />
          )}

          {currentRoute === '/ban-do-may' && (
            <CloudMapPage
              activeDestination={activeDestinationId}
              pickupCity={filters.pickupCity}
              onOpenWeather={() => setWeatherOpen(true)}
              onBookPlannedTrip={handleBookPlannedTrip}
            />
          )}

          {currentRoute === '/cam-nang' && (
            <JournalPage
              articles={JOURNAL_ARTICLES}
              reviews={reviews}
              onReadArticle={setSelectedArticle}
              onQuickAction={handleQuickLookupAction}
              onOpenSubmitReview={() => setReviewOpen(true)}
              onOpenPhoto={(url, caption) => setLightboxPhoto({ url, caption })}
            />
          )}

          {currentRoute === '/admin' && (
            <AdminPage
              bookings={bookings}
              listings={listings}
              destinations={destinations}
              reviews={reviews}
              onUpdateBookingStatus={(code, status) => {
                setBookings((prev) =>
                  prev.map((b) => (b.code === code ? { ...b, status } : b)),
                )
                showToast(`Đã cập nhật đơn ${code} → ${status}`)
              }}
              onCreateBooking={(record) => {
                setBookings((prev) => [record, ...prev])
                showToast(`Đã tạo đơn thủ công ${record.code}`)
              }}
              onDeleteBooking={(code) => {
                setBookings((prev) => prev.filter((b) => b.code !== code))
                showToast(`Đã xoá đơn ${code}`)
              }}
              onUpdateListing={(id, patch) => {
                setListings((prev) =>
                  prev.map((l) => (l.id === id ? { ...l, ...patch } : l)),
                )
              }}
              onAddListing={(created) => {
                setListings((prev) => [created, ...prev])
                showToast(`Đã thêm "${created.title}" lên trang khách`)
              }}
              onDeleteListing={(id) => {
                setListings((prev) => prev.filter((l) => l.id !== id))
                showToast('Đã gỡ dịch vụ khỏi danh sách')
              }}
              onUpdateDestinationWeather={handleUpdateDestinationWeather}
              onReplyReview={(reviewId, reply) => {
                setReviews((prev) =>
                  prev.map((r) => (r.id === reviewId ? { ...r, hostReply: reply } : r)),
                )
                showToast('Đã lưu phản hồi chính thức của BảnMây')
              }}
              onDeleteReview={(reviewId) => {
                setReviews((prev) => prev.filter((r) => r.id !== reviewId))
                showToast('Đã xoá đánh giá')
              }}
              onResetAllData={handleResetAllData}
              onOpenWeatherRadar={(destId) => {
                setActiveDestinationId(destId)
                setWeatherOpen(true)
              }}
            />
          )}
        </Suspense>
      </main>

      <Footer
        onOpenWeather={() => setWeatherOpen(true)}
        onOpenLookup={() => {
          setLookupSeed('')
          setLookupOpen(true)
        }}
        onOpenGuarantee={() => setGuaranteeOpen(true)}
        onNavigate={navigateTo}
      />

      {/* Live Status Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="bm-glass-dark fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
        >
          {toastMsg}
        </div>
      )}

      {/* Native <dialog> Modals (lazy-loaded on demand for minimal initial JS) */}
      <Suspense fallback={null}>
        {weatherOpen && (
          <WeatherRadarModal
            open={weatherOpen}
            onClose={() => setWeatherOpen(false)}
            destinations={destinations}
            initialDestinationId={activeDestinationId}
            onSelectDestination={handleSelectDestination}
            onOpenPlanner={() => navigateTo('/ban-do-may')}
          />
        )}

        {selectedListing && (
          <BookingModal
            key={`${selectedListing.id}-${selectedListing.price}`}
            listing={selectedListing}
            onClose={() => setSelectedListing(null)}
            defaultPickupCity={filters.pickupCity}
            defaultCheckIn={filters.checkIn}
            defaultCheckOut={filters.checkOut}
            defaultGuests={filters.guests}
            onBookingCreated={(record) => {
              setBookings((prev) => [record, ...prev])
              showToast(`Đã tạo đơn ${record.code} thành công!`)
            }}
            onViewOrder={(code) => {
              setLookupSeed(code)
              setLookupOpen(true)
            }}
          />
        )}

        {lookupOpen && (
          <OrderLookupModal
            key={`${lookupOpen}-${lookupSeed}`}
            open={lookupOpen}
            onClose={() => setLookupOpen(false)}
            bookings={bookings}
            initialQuery={lookupSeed}
          />
        )}

        {wishlistOpen && (
          <WishlistModal
            open={wishlistOpen}
            onClose={() => setWishlistOpen(false)}
            savedListings={savedListings}
            onRemove={handleToggleSave}
            onSelectListing={setSelectedListing}
          />
        )}

        {reviewOpen && (
          <SubmitReviewModal
            open={reviewOpen}
            onClose={() => setReviewOpen(false)}
            onSubmitReview={(rev) => {
              setReviews((prev) => [rev, ...prev])
              showToast('Cảm ơn bạn đã gửi trải nghiệm lên cộng đồng BảnMây!')
            }}
          />
        )}

        {selectedArticle && (
          <ArticleModal
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
            onOpenPlanner={() => navigateTo('/ban-do-may')}
          />
        )}

        {lightboxPhoto && (
          <PhotoLightboxModal
            photo={lightboxPhoto}
            onClose={() => setLightboxPhoto(null)}
          />
        )}

        {guaranteeOpen && (
          <GuaranteeModal
            open={guaranteeOpen}
            onClose={() => setGuaranteeOpen(false)}
          />
        )}

        {commandOpen && (
          <CommandPalette
            key={`cmd-${commandOpen}`}
            open={commandOpen}
            onClose={() => setCommandOpen(false)}
            onNavigate={navigateTo}
            onSelectDestination={handleSelectDestination}
            onSelectListing={setSelectedListing}
            onOpenWeather={() => setWeatherOpen(true)}
            onOpenLookup={() => {
              setLookupSeed('')
              setLookupOpen(true)
            }}
            onReplayCurtain={() => {
              navigateTo('/')
              setCurtainKey((k) => k + 1)
            }}
          />
        )}
      </Suspense>
    </div>
  )
}
