import { lazy, Suspense, useEffect, useEffectEvent, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import { api, ApiError } from './data/api'
import { makeAgentTools, type AgentContext } from './data/agentTools'
import { applyIntent, type Intent } from './data/intent'
import { addDays, countNights, getOfferListing, todayInVietnam, type AdminData, type BookingListing, type Plan } from './data/booking'
import { ArrowUpRight, Bike, Bus, Compass, Home, Mountain } from 'lucide-react'
import { BookingSearchBar, type SearchFilters } from './components/BookingSearchBar'
import { ChatWidget } from './components/ChatWidget'
import { CloudCurtainIntro } from './components/CloudAtmosphere'
import { ExploreToolsSection } from './components/ExploreToolsSection'
import { ScrollJourney } from './components/journey/ScrollJourney'
import { AirLayer } from './components/AirLayer'
import { FogSpotlightReveal } from './components/FogSpotlightReveal'
import { Footer } from './components/Footer'
import { HeroSection } from './components/HeroSection'
import { JournalSection } from './components/JournalSection'
import { ListingsSection } from './components/ListingsSection'
import { Navbar, type AppRoute } from './components/Navbar'
import { NightCabinShowcase } from './components/NightCabinShowcase'
import { ReviewsSection } from './components/ReviewsSection'
import { TravelFaqAccordion } from './components/TravelFaqAccordion'
import {
  DESTINATIONS,
  JOURNAL_ARTICLES,
  type DestinationId,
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

const SAVED_KEY = 'banmay_saved_v1'

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Không thể hoàn tất yêu cầu.'
}

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/xe-cabin',
  '/homestay',
  '/thue-xe-may',
  '/ban-do-may',
  '/cam-nang',
  '/admin',
  '/quyen-rieng-tu',
]

function readRouteFromUrl(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return VALID_ROUTES.includes(path as AppRoute) ? (path as AppRoute) : '/'
}

function getDefaultDates() {
  const checkIn = addDays(todayInVietnam(), 5)
  return { checkIn, checkOut: addDays(checkIn, 1) }
}

const PAGE_SHOWCASE_PORTALS: {
  route: AppRoute
  title: string
  badge: string
  image: string
  icon: typeof Bus
}[] = [
  {
    route: '/xe-cabin',
    title: 'Xe cabin đêm',
    badge: 'Chọn khoang giường',
    image: '/images/exp-night-cabin.webp',
    icon: Bus,
  },
  {
    route: '/homestay',
    title: 'Homestay view mây',
    badge: 'Lưu trú trên núi',
    image: '/images/stay-cloud-villa.webp',
    icon: Home,
  },
  {
    route: '/thue-xe-may',
    title: 'Thuê xe máy',
    badge: 'PG-1, Wave, XR150',
    image: '/images/exp-motorbike.webp',
    icon: Bike,
  },
  {
    route: '/ban-do-may',
    title: 'Bản đồ biển mây',
    badge: 'Mực mây 1.200–2.400m',
    image: '/images/hero-taxua.webp',
    icon: Mountain,
  },
  {
    route: '/cam-nang',
    title: 'Cẩm nang vùng cao',
    badge: 'Tạp chí · Checklist',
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
  const [filters, setFilters] = useState<SearchFilters>({
    service: 'combo',
    pickupCity: 'Hà Nội',
    destination: 'taxua',
    checkIn: defaultDates.checkIn,
    checkOut: defaultDates.checkOut,
    guests: 2,
  })

  // Home listings filter state
  const [homestayRegion, setHomestayRegion] = useState<DestinationId | null>(null)
  const [listingCategory, setListingCategory] = useState<'all' | TravelListing['category']>('all')
  const [listingDestFilter, setListingDestFilter] = useState<'all' | DestinationId>('all')
  const [exploreTool, setExploreTool] = useState<'map' | 'planner'>('map')

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]')
      return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : []
    } catch {
      return []
    }
  })
  const [listings, setListings] = useState<TravelListing[]>([])
  const [destinations, setDestinations] = useState(DESTINATIONS)
  const [reviews, setReviews] = useState<TravelerReview[]>([])
  const [availabilityResult, setAvailabilityResult] = useState<{ key: string; units: Record<string, number> } | null>(null)
  const [inventoryVersion, setInventoryVersion] = useState(0)
  const [catalogUnavailable, setCatalogUnavailable] = useState(false)
  const [admin, setAdmin] = useState<AdminData | null>(null)
  const [adminLoading, setAdminLoading] = useState(true)
  const [adminError, setAdminError] = useState('')
  const [adminKey, setAdminKey] = useState('')
  const [adminBusy, setAdminBusy] = useState(false)
  // Dialog states
  const [weatherOpen, setWeatherOpen] = useState(false)
  const [lookupOpen, setLookupOpen] = useState(false)
  const [lookupSeed, setLookupSeed] = useState('')
  const [lookupPhone, setLookupPhone] = useState('')
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [guaranteeOpen, setGuaranteeOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [selectedListing, setSelectedListing] = useState<BookingListing | null>(null)
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null)
  const [lightboxPhoto, setLightboxPhoto] = useState<{ url: string; caption: string } | null>(null)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  useEffect(() => {
    const onPopState = () => {
      const route = readRouteFromUrl()
      setAdmin(null)
      setAdminLoading(true)
      setAdminError('')
      setCurrentRoute(route)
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
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds))
    } catch {
      // Saved favorites are optional when storage is unavailable.
    }
  }, [savedIds])

  useEffect(() => {
    let active = true
    const refresh = () => {
      void api.catalog().then((data) => {
        if (!active) return
        setListings(data.listings)
        setDestinations(data.destinations)
        setReviews(data.reviews)
        setCatalogUnavailable(false)
      }).catch(() => {
        if (active) setCatalogUnavailable(true)
      })
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
    }
  }, [])

  useEffect(() => {
    if (currentRoute !== '/admin') return
    let active = true
    void api.admin().then((data) => {
      if (active) setAdmin(data)
    }).catch((error: unknown) => {
      if (!active) return
      setAdmin(null)
      if (!(error instanceof ApiError && error.status === 401)) setAdminError(errorMessage(error))
    }).finally(() => {
      if (active) setAdminLoading(false)
    })
    return () => { active = false }
  }, [currentRoute])

  const availabilityKey = `${filters.checkIn}|${filters.checkOut}|${inventoryVersion}`
  const availability = availabilityResult?.key === availabilityKey ? availabilityResult.units : null

  useEffect(() => {
    let active = true
    const refresh = () => {
      void api.availability(filters.checkIn, filters.checkOut).then((result) => {
        if (active) setAvailabilityResult({ key: availabilityKey, units: result })
      }).catch(() => { if (active) setAvailabilityResult(null) })
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
    }
  }, [filters.checkIn, filters.checkOut, availabilityKey])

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

  /** `after` chạy khi trang mới đã dựng xong trong DOM. */
  const navigateTo = (route: AppRoute, after?: () => void) => {
    if (route === currentRoute) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      after?.()
      return
    }

    const fromIdx = VALID_ROUTES.indexOf(currentRoute)
    const toIdx = VALID_ROUTES.indexOf(route)
    const direction = toIdx >= fromIdx ? 'forward' : 'backward'

    const commitRoute = () => {
      window.history.pushState({}, '', route)
      flushSync(() => {
        setAdmin(null)
        setAdminLoading(true)
        setAdminError('')
        setCurrentRoute(route)
      })
      window.scrollTo({ top: 0, behavior: 'auto' })
      after?.()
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

  const nights = Math.max(1, countNights(filters.checkIn, filters.checkOut) || 1)

  const handleSelectDestination = (id: DestinationId) => {
    if (id !== activeDestinationId) {
      setActiveDestinationId(id)
      setFilters((prev) => ({ ...prev, destination: id }))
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
      setHomestayRegion(next.destination)
      navigateTo('/homestay')
      showToast(`Đang mở bộ sưu tập Homestay ${DESTINATIONS.find((d) => d.id === next.destination)?.name ?? ''}`)
      return
    }
    setListingCategory(next.service)
    setListingDestFilter(next.destination)
    document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const destName = DESTINATIONS.find((d) => d.id === next.destination)?.name ?? ''
    showToast(`Đang hiển thị dịch vụ tại ${destName} (${countNights(next.checkIn, next.checkOut)} đêm · ${next.guests} khách)`)
  }

  const handlePaletteIntent = (intent: Intent, listing?: TravelListing) => {
    const next = applyIntent(filters, intent)
    if (listing || !(intent.service || intent.destination)) {
      setFilters(next)
      if (listing) return setSelectedListing(listing)
    }
    if (intent.service === 'cabin' || intent.service === 'motorbike' || intent.service === 'homestay') {
      return handleSearchSubmit(next)
    }
    navigateTo('/', () => {
      if (intent.service) return handleSearchSubmit(next)
      if (intent.destination) {
        setFilters(next)
        setActiveDestinationId(next.destination)
        setListingCategory('all')
        setListingDestFilter(next.destination)
      }
      document.getElementById(intent.destination ? 'listings' : 'lich-trinh')?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  const agentListings = useEffectEvent(() => listings)
  const agentOpenBooking = useEffectEvent<AgentContext['openBooking']>((listing, patch) => {
    if (selectedListing) return false
    setFilters((prev) => ({ ...prev, ...patch }))
    setSelectedListing(listing)
    return true
  })

  // WebMCP: chỉ chạy trên trình duyệt có document.modelContext, nơi khác bỏ qua
  useEffect(() => {
    const { modelContext } = document as Document & {
      modelContext?: { registerTool: (tool: object, options: { signal: AbortSignal }) => unknown }
    }
    if (!modelContext) return
    const controller = new AbortController()
    for (const tool of makeAgentTools({
      listings: () => agentListings(),
      availability: api.availability,
      openBooking: (listing, patch) => agentOpenBooking(listing, patch),
    })) {
      void Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal }))
        .catch((error: unknown) => console.warn('WebMCP:', error))
    }
    return () => controller.abort()
  }, [])

  const handleChatView = (view: 'weather' | 'lookup' | 'plan' | 'guide', destination?: DestinationId) => {
    if (destination) handleSelectDestination(destination)
    if (view === 'weather') setWeatherOpen(true)
    else if (view === 'plan') navigateTo('/ban-do-may')
    else if (view === 'guide') navigateTo('/cam-nang')
    else {
      setLookupSeed('')
      setLookupPhone('')
      setLookupOpen(true)
    }
  }

  const handleBookComboFromCabin = (fare: PickupFare) => {
    setFilters((prev) => ({ ...prev, pickupCity: fare.city }))
    setSelectedListing(getOfferListing({ kind: 'cabin-combo', destinationId: activeDestination.id, city: fare.city }, listings))
  }

  const handleBookCabinPod = ({ fare, pods }: { fare: PickupFare; pods: string[] }) => {
    setFilters((prev) => ({ ...prev, pickupCity: fare.city, guests: pods.length }))
    setSelectedListing(getOfferListing({ kind: 'cabin', destinationId: activeDestination.id, city: fare.city, pods }, listings))
  }

  const handleBookPlannedTrip = (plan: Plan) => {
    setFilters((prev) => ({ ...prev, pickupCity: plan.pickupCity, guests: plan.guests, destination: plan.destinationId }))
    setSelectedListing(getOfferListing({ kind: 'plan', ...plan }, listings))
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
      setLookupPhone('')
      setLookupOpen(true)
    } else if (action === 'guarantee') {
      setGuaranteeOpen(true)
    }
  }

  const savedListings = useMemo(
    () => listings.filter((item) => savedIds.includes(item.id)),
    [savedIds, listings],
  )

  const bikeListing = listings.find((item) => item.category === 'motorbike' && item.packages.some((pkg) => pkg.id === 'pg1'))

  const applyAdmin = (data: AdminData) => {
    setAdmin(data)
    setListings(data.listings)
    setDestinations(data.destinations)
    setReviews(data.reviews.filter((item) => !item.pending))
  }

  const runAdminAction = async (action: string, body: object, message?: string) => {
    setAdminError('')
    try {
      applyAdmin(await api.adminAction(action, body))
      setInventoryVersion((version) => version + 1)
      if (message) showToast(message)
      return true
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setAdmin(null)
      setAdminError(errorMessage(error))
      return false
    }
  }

  const loginAdmin = async (event: React.FormEvent) => {
    event.preventDefault()
    setAdminBusy(true)
    setAdminError('')
    try {
      applyAdmin(await api.login(adminKey.trim()))
      setAdminKey('')
    } catch (error) {
      setAdminError(errorMessage(error))
    } finally {
      setAdminBusy(false)
    }
  }

  return (
    <div className="alpine-canvas relative min-h-dvh text-ink">
      {currentRoute === '/' && curtainKey > 0 && (
        <CloudCurtainIntro
          replayKey={curtainKey}
          destinationName={activeDestination.name}
          altitudeM={activeDestination.altitudeM}
        />
      )}

      {currentRoute === '/' && <AirLayer />}

      <Navbar
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
        savedCount={savedIds.length}
        onOpenWeather={() => setWeatherOpen(true)}
        onOpenLookup={() => {
          setLookupSeed('')
          setLookupPhone('')
          setLookupOpen(true)
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenGuarantee={() => setGuaranteeOpen(true)}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <main className={`relative z-10 ${
        currentRoute === '/' ? 'bm-editorial-home'
          : currentRoute === '/admin' || currentRoute === '/quyen-rieng-tu' ? '' : 'bm-editorial-page'
      }`}>
        {catalogUnavailable && currentRoute !== '/admin' && (
          <p role="alert" className="mx-auto max-w-3xl px-5 pt-24 text-sm text-rose-800">
            Chưa tải được danh mục từ máy chủ. Vui lòng tải lại trang hoặc liên hệ qua thông tin ở cuối trang.
          </p>
        )}
        {currentRoute === '/' && (
          <>
            <HeroSection
              destinations={destinations}
              activeDestination={activeDestination}
              onSelectDestination={handleSelectDestination}
              onOpenWeather={() => setWeatherOpen(true)}
              onOpenCloudMap={() => navigateTo('/ban-do-may')}
              lang={lang}
            />

            <BookingSearchBar
              filters={filters}
              onChange={setFilters}
              onSubmitSearch={handleSearchSubmit}
            />

            <ScrollJourney
              destinations={destinations}
              lang={lang}
              onViewStays={(id) => {
                handleSelectDestination(id)
                setHomestayRegion(id)
                navigateTo('/homestay')
              }}
              onPlanTrip={(id) => {
                handleSelectDestination(id)
                document.getElementById('lich-trinh')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }}
            />

            <section className="bm-editorial-services bm-editorial-width" aria-labelledby="home-services-title">
              <div className="bm-editorial-section-heading bm-scroll-reveal">
                <h2 id="home-services-title">Đi xa theo cách của bạn.</h2>
                <p>Chọn một chuyến xe, một nơi thức dậy giữa mây, hoặc tự lái qua những cung đường đèo.</p>
              </div>

              <div className="bm-editorial-service-grid">
                {PAGE_SHOWCASE_PORTALS.slice(0, 3).map((portal) => (
                  <a key={portal.route} href={portal.route} className="bm-editorial-service bm-scroll-reveal"
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                      event.preventDefault()
                      navigateTo(portal.route)
                    }}>
                    <img src={portal.image} alt="" loading="lazy" width={640} height={480} />
                    <div className="bm-editorial-service-content">
                      <div>
                        <span>{portal.badge}</span>
                        <h3>{portal.title}</h3>
                      </div>
                      <ArrowUpRight size={22} aria-hidden="true" />
                    </div>
                  </a>
                ))}
              </div>

              <div className="bm-editorial-service-links">
                {PAGE_SHOWCASE_PORTALS.slice(3).map((portal) => {
                  const Icon = portal.icon
                  return (
                    <a key={portal.route} href={portal.route}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                        event.preventDefault()
                        navigateTo(portal.route)
                      }}>
                      <Icon size={18} aria-hidden="true" />
                      <span>{portal.title}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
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
                availability={availability}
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
              checkIn={filters.checkIn}
              checkOut={filters.checkOut}
              inventoryVersion={inventoryVersion}
              onDatesChange={(checkIn, checkOut) => setFilters((prev) => ({ ...prev, checkIn, checkOut }))}
              onBookCombo={handleBookComboFromCabin}
              selectedCity={filters.pickupCity}
              onSelectCity={(city) => setFilters((prev) => ({ ...prev, pickupCity: city }))}
              onBookCabinPod={handleBookCabinPod}
              onNavigate={(r) => navigateTo(r as AppRoute)}
            />
          )}

          {currentRoute === '/homestay' && (
            <HomestayPage
              key={homestayRegion ?? 'all'}
              listings={listings}
              initialRegion={homestayRegion}
              availability={availability}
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

          {currentRoute === '/quyen-rieng-tu' && (
            <section className="mx-auto max-w-[760px] space-y-5 px-5 pt-28 pb-20">
              <h1 className="text-3xl font-bold">Chính sách quyền riêng tư</h1>
              <p>BảnMây Travel sử dụng họ tên, số điện thoại, ngày đi và thông tin trong yêu cầu để liên hệ, xác nhận và hỗ trợ đặt dịch vụ.</p>
              <p>Câu bạn gõ ở ô tìm nhanh và khung trò chuyện có thể được gửi tới TypeSafe (mô hình Jev) hoặc Anthropic (mô hình Claude) để trả lời. Vui lòng không nhập thông tin cá nhân vào hai nơi này.</p>
              <p>Nhân viên có quyền quản trị xử lý thông tin liên hệ. Khi tra cứu, hệ thống yêu cầu mã đơn và số điện thoại rồi chỉ hiển thị thông tin chuyến đi và trạng thái.</p>
              <p>Phiên quản trị sử dụng cookie. Danh sách yêu thích được lưu trên trình duyệt của bạn. Tên và nội dung đánh giá sẽ xuất hiện công khai sau khi được duyệt.</p>
              <p>Vui lòng tránh nhập thông tin thanh toán hoặc giấy tờ tùy thân vào ghi chú. Để hỏi về dữ liệu hoặc yêu cầu cập nhật, xóa dữ liệu, hãy liên hệ <a className="underline" href="mailto:lienhe@banmaytravel.vn">lienhe@banmaytravel.vn</a>.</p>
            </section>
          )}

          {currentRoute === '/admin' && (
            <>
              {adminError && (
                <p role="alert" className="mx-auto max-w-xl px-5 pt-24 text-sm text-rose-800">{adminError}</p>
              )}
              {adminLoading ? (
                <p role="status" className="mx-auto max-w-xl px-5 pt-28 pb-16">Đang kiểm tra phiên quản trị…</p>
              ) : admin ? (
                <AdminPage
                  bookings={admin.bookings}
                  listings={admin.listings}
                  destinations={admin.destinations}
                  reviews={admin.reviews}
                  onUpdateBookingStatus={(code, status) => runAdminAction('order-status', { code, status })}
                  onCreateBooking={(record) => runAdminAction('order-create', { record }, 'Đã lưu đơn thủ công')}
                  onDeleteBooking={(code) => runAdminAction('order-delete', { code }, 'Đã xóa đơn')}
                  onUpdateListing={(id, patch) => runAdminAction('listing-update', { id, patch })}
                  onAddListing={(listing) => runAdminAction('listing-add', { listing }, 'Đã thêm dịch vụ')}
                  onDeleteListing={(id) => runAdminAction('listing-delete', { id }, 'Đã gỡ dịch vụ')}
                  onUpdateDestinationWeather={(id, patch) => runAdminAction('weather-update', { id, patch })}
                  onReplyReview={(id, reply) => runAdminAction('review-reply', { id, reply }, 'Đã lưu phản hồi')}
                  onPublishReview={(id) => runAdminAction('review-publish', { id }, 'Đã duyệt đánh giá')}
                  onDeleteReview={(id) => runAdminAction('review-delete', { id }, 'Đã xóa đánh giá')}
                  onRefresh={() => {
                    void api.admin().then(applyAdmin).catch((error: unknown) => {
                      if (error instanceof ApiError && error.status === 401) setAdmin(null)
                      setAdminError(errorMessage(error))
                    })
                  }}
                  onLogout={() => {
                    void api.logout().then(() => setAdmin(null)).catch((error: unknown) => setAdminError(errorMessage(error)))
                  }}
                  onOpenWeatherRadar={(destId) => {
                    setActiveDestinationId(destId)
                    setWeatherOpen(true)
                  }}
                />
              ) : (
                <section className="mx-auto max-w-xl px-5 pt-28 pb-20">
                  <h1 className="mb-5 text-3xl font-bold">Đăng nhập quản trị</h1>
                  <form onSubmit={(event) => void loginAdmin(event)} className="space-y-4 rounded-xl border border-rule bg-surface p-6">
                    <label className="block text-sm font-semibold">
                      Khóa quản trị
                      <input type="password" required autoComplete="current-password" maxLength={64}
                        value={adminKey} onChange={(event) => setAdminKey(event.target.value)}
                        className="mt-2 w-full rounded-lg border border-rule px-3 py-2" />
                    </label>
                    <button type="submit" disabled={adminBusy}
                      className="rounded-lg bg-forest-800 px-4 py-2 text-sm font-bold text-white">
                      {adminBusy ? 'Đang đăng nhập…' : 'Đăng nhập'}
                    </button>
                  </form>
                </section>
              )}
            </>
          )}
        </Suspense>
      </main>

      <Footer
        onOpenWeather={() => setWeatherOpen(true)}
        onOpenLookup={() => {
          setLookupSeed('')
          setLookupPhone('')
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
      {currentRoute !== '/admin' && (
        <ChatWidget
          listings={listings}
          onBook={(listing, intent) => handlePaletteIntent(intent, listing)}
          onView={handleChatView}
        />
      )}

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
            onBookingCreated={() => setInventoryVersion((version) => version + 1)}
            onViewOrder={(code, phone) => {
              setLookupSeed(code)
              setLookupPhone(phone)
              setLookupOpen(true)
            }}
          />
        )}

        {lookupOpen && (
          <OrderLookupModal
            key={`${lookupOpen}-${lookupSeed}`}
            open={lookupOpen}
            onClose={() => setLookupOpen(false)}
            initialQuery={lookupSeed}
            initialPhone={lookupPhone}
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
            onSubmitReview={async (review) => {
              await api.submitReview(review)
              showToast('Đã nhận đánh giá. Đánh giá sẽ hiển thị sau khi được duyệt.')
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
            catalogListings={listings}
            key={`cmd-${commandOpen}`}
            open={commandOpen}
            onClose={() => setCommandOpen(false)}
            onNavigate={navigateTo}
            onSelectDestination={handleSelectDestination}
            onSelectListing={setSelectedListing}
            onIntent={handlePaletteIntent}
            onOpenWeather={() => setWeatherOpen(true)}
            onOpenLookup={() => {
              setLookupSeed('')
              setLookupPhone('')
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
