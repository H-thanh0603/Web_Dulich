import { useEffect, useState } from 'react'
import {
  ChevronDown,
  CloudSun,
  Compass,
  Globe,
  Heart,
  Menu,
  Mountain,
  PackageSearch,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'

export type AppRoute =
  | '/'
  | '/xe-cabin'
  | '/homestay'
  | '/thue-xe-may'
  | '/ban-do-may'
  | '/cam-nang'
  | '/admin'
  | '/quyen-rieng-tu'

interface NavbarProps {
  currentRoute: AppRoute
  onNavigate: (route: AppRoute) => void
  lang: 'vi' | 'en'
  onToggleLang: () => void
  savedCount: number
  onOpenWeather: () => void
  onOpenLookup: () => void
  onOpenWishlist: () => void
  onOpenGuarantee: () => void
  onOpenCommand: () => void
}

const LIGHT_HEADER_ROUTES = new Set<AppRoute>(['/homestay', '/cam-nang', '/admin', '/quyen-rieng-tu'])

export function Navbar({
  currentRoute,
  onNavigate,
  lang,
  onToggleLang,
  savedCount,
  onOpenWeather,
  onOpenLookup,
  onOpenWishlist,
  onOpenGuarantee,
  onOpenCommand,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 42)
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [currentRoute])

  const isHome = currentRoute === '/'
  const useSolidSurface = scrolled || LIGHT_HEADER_ROUTES.has(currentRoute)

  const navItems: { route: AppRoute; label: string }[] = [
    { route: '/xe-cabin', label: lang === 'vi' ? 'Xe cabin' : 'Night Cabin' },
    { route: '/homestay', label: lang === 'vi' ? 'Homestay' : 'Homestays' },
    { route: '/thue-xe-may', label: lang === 'vi' ? 'Thuê xe máy' : 'Motorbikes' },
    { route: '/ban-do-may', label: lang === 'vi' ? 'Bản đồ mây' : 'Cloud Map' },
    { route: '/cam-nang', label: lang === 'vi' ? 'Cẩm nang' : 'Journal' },
  ]

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, route: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    setMobileOpen(false)
    onNavigate(route)
  }

  return (
    <header
      className={`bm-site-header fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${isHome ? 'bm-editorial-nav' : ''} ${
        useSolidSurface
          ? 'bm-nav-solid text-ink'
          : 'bg-gradient-to-b from-forest-night/55 via-forest-night/20 to-transparent text-white'
      }`}
    >
      <div className={`relative mx-auto flex items-center justify-between gap-2 ${
        isHome ? 'bm-editorial-nav-inner' : 'h-[64px] max-w-[1240px] px-4 sm:px-6 lg:px-10'
      }`}>
        {/* Brand Wordmark -> Home */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          aria-current={currentRoute === '/' ? 'page' : undefined}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap py-1 focus-visible:outline-offset-4"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-extrabold tracking-tight transition-colors ${
              useSolidSurface
                ? 'bg-forest-800 text-white'
                : 'border border-white/35 bg-forest-900/75 text-white'
            }`}
          >
            {isHome ? <Mountain size={19} aria-hidden="true" /> : 'BM'}
          </span>
          <span className="text-[16px] font-extrabold tracking-tight sm:text-[17px]">
            <span>BảnMây</span>{' '}
            <span className={useSolidSurface ? 'text-sunset-500' : 'text-sunrise'}>Travel</span>
          </span>
        </a>

        {/* Desktop Primary Nav — clean text-only links */}
        <nav
          aria-label={lang === 'vi' ? 'Điều hướng chính' : 'Primary navigation'}
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const isCurrent = currentRoute === item.route
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[14px] transition-colors ${
                  useSolidSurface
                    ? isCurrent
                      ? 'font-bold text-forest-800'
                      : 'font-medium text-ink hover:text-forest-700'
                    : isCurrent
                      ? 'font-bold text-white'
                      : 'font-medium text-white/90 hover:text-white'
                }`}
              >
                {item.label}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 bottom-1 h-0.5 rounded-full ${
                      useSolidSurface ? 'bg-sunset-500' : 'bg-sunrise'
                    }`}
                  />
                )}
              </a>
            )
          })}

          {/* Native Popover Utilities Dropdown */}
          <div className="relative">
            <button
              type="button"
              {...({ popoverTarget: 'nav-utilities-popover' } as Record<string, string>)}
              aria-controls="nav-utilities-popover"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-medium transition-colors ${
                useSolidSurface
                  ? 'text-ink hover:text-forest-700'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              <span>{lang === 'vi' ? 'Tiện ích' : 'Tools'}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </button>

            <div
              id="nav-utilities-popover"
              {...({ popover: 'auto' } as Record<string, string>)}
              className="bm-popover-panel fixed top-[68px] right-auto left-1/2 w-72 -translate-x-1/2 p-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  document.getElementById('nav-utilities-popover')?.hidePopover?.()
                  onOpenWeather()
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-forest-50"
              >
                <CloudSun className="mt-0.5 h-4 w-4 shrink-0 text-sunset-500" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-ink">Mô phỏng biển mây</div>
                  <div className="text-xs text-ink-muted">Xác suất mây, gió &amp; giờ vàng</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  document.getElementById('nav-utilities-popover')?.hidePopover?.()
                  onOpenLookup()
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-forest-50"
              >
                <PackageSearch className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-ink">Tra cứu đơn đặt</div>
                  <div className="text-xs text-ink-muted">Nhập mã đơn và số điện thoại</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  document.getElementById('nav-utilities-popover')?.hidePopover?.()
                  onOpenGuarantee()
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-forest-50"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-ink">Cam kết dịch vụ chuẩn</div>
                  <div className="text-xs text-ink-muted">Minh bạch giá, không phụ thu ẩn</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  document.getElementById('nav-utilities-popover')?.hidePopover?.()
                  onOpenCommand()
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-forest-50"
              >
                <Search className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-ink">Tìm nhanh toàn trang</div>
                  <div className="text-xs text-ink-muted">Phím tắt Ctrl+K để mở bất cứ lúc nào</div>
                </div>
              </button>
            </div>
          </div>
        </nav>

        {/* Right Utilities — airy text-first strip */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Danh sách đã lưu (${savedCount})`}
            className={`relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold transition-colors ${
              useSolidSurface
                ? 'text-ink hover:bg-forest-50'
                : 'text-white/90 hover:bg-white/12'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${savedCount > 0 ? 'fill-sunset-500 text-sunset-500' : ''}`}
              aria-hidden="true"
            />
            {savedCount > 0 && (
              <span className="tabular-nums text-xs font-bold">{savedCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Chuyển ngôn ngữ Tiếng Việt / English"
            className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[13px] font-bold transition-colors ${
              useSolidSurface
                ? 'text-ink hover:bg-forest-50'
                : 'text-white hover:bg-white/12'
            }`}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLookup}
            className={`hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13.5px] font-bold transition-colors sm:inline-flex ${
              useSolidSurface
                ? 'text-forest-800 hover:bg-forest-50'
                : 'text-white hover:bg-white/12'
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'vi' ? 'Tra cứu đơn' : 'Track'}</span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors lg:hidden ${
              useSolidSurface
                ? 'bg-forest-800 text-white hover:bg-forest-700'
                : 'border border-white/25 bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Edge-to-edge thin Sunset-Orange scroll progress bar */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar"
        style={{ '--scroll-progress': scrollProgress } as React.CSSProperties}
      />

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-rule bg-white px-4 pt-3 pb-5 text-ink shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              aria-current={currentRoute === '/' ? 'page' : undefined}
              className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold ${
                currentRoute === '/' ? 'bg-forest-50 text-forest-800' : 'text-ink hover:bg-forest-50'
              }`}
            >
              Trang chủ
            </a>
            {navItems.map((item) => (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={currentRoute === item.route ? 'page' : undefined}
                className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold ${
                  currentRoute === item.route
                    ? 'bg-forest-50 text-forest-800'
                    : 'text-ink hover:bg-forest-50'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-forest-900/10 pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenWeather()
              }}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-forest-50 px-3 text-xs font-semibold text-forest-800"
            >
              <CloudSun className="h-4 w-4 text-sunset-600" aria-hidden="true" />
              <span>Mô phỏng biển mây</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenLookup()
              }}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-forest-800 px-3 text-xs font-semibold text-white"
            >
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              <span>Tra cứu đơn</span>
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
