import { useEffect, useState } from 'react'
import {
  ChevronDown,
  CloudSun,
  Compass,
  Globe,
  Heart,
  LayoutDashboard,
  Menu,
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

interface NavbarProps {
  currentRoute: AppRoute
  onNavigate: (route: AppRoute) => void
  lang: 'vi' | 'en'
  onToggleLang: () => void
  savedCount: number
  bookingCount: number
  onOpenWeather: () => void
  onOpenLookup: () => void
  onOpenWishlist: () => void
  onOpenGuarantee: () => void
  onOpenCommand: () => void
}

const LIGHT_HEADER_ROUTES = new Set<AppRoute>(['/homestay', '/cam-nang', '/admin'])

export function Navbar({
  currentRoute,
  onNavigate,
  lang,
  onToggleLang,
  savedCount,
  bookingCount,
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
      className={`bm-site-header fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        useSolidSurface ? 'px-2.5 pt-2.5 sm:px-4' : ''
      }`}
    >
      <div
        className={`relative mx-auto flex max-w-[1240px] items-center justify-between gap-1.5 overflow-hidden transition-all duration-300 sm:gap-2 ${
          useSolidSurface
            ? 'bm-glass-nav-float h-[56px] rounded-full px-2.5 text-ink sm:h-[62px] sm:px-5'
            : 'h-[72px] bg-gradient-to-b from-forest-night/68 via-forest-night/25 to-transparent px-4 text-white sm:px-6 lg:px-8'
        }`}
      >
        {/* Brand Wordmark -> Home */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          aria-current={currentRoute === '/' ? 'page' : undefined}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full py-1 focus-visible:outline-offset-4 sm:gap-2.5"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-extrabold tracking-tight transition-colors sm:h-9 sm:w-9 sm:text-xs ${
              useSolidSurface
                ? 'bg-forest-800 text-white'
                : 'border border-white/25 bg-forest-900/85 text-white backdrop-blur-sm'
            }`}
          >
            BM
          </span>
          <span className="text-[15px] font-extrabold tracking-tight sm:text-[17px]">
            <span>BảnMây</span>{' '}
            <span className={useSolidSurface ? 'text-sunset-500' : 'text-sunrise'}>Travel</span>
          </span>
        </a>

        {/* Desktop Primary Nav */}
        <nav
          aria-label={lang === 'vi' ? 'Điều hướng chính' : 'Primary navigation'}
          className="hidden items-center gap-0.5 lg:flex"
        >
          {navItems.map((item) => {
            const isCurrent = currentRoute === item.route
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors ${
                  useSolidSurface
                    ? isCurrent
                      ? 'bg-forest-50 font-bold text-forest-800'
                      : 'text-ink hover:bg-forest-50/70 hover:text-forest-800'
                    : isCurrent
                      ? 'bg-white/20 font-bold text-white'
                      : 'text-white/90 hover:bg-white/15 hover:text-white'
                }`}
              >
                {item.label}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3.5 bottom-1 h-0.5 rounded-full ${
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
              {...({ popovertarget: 'nav-utilities-popover' } as Record<string, string>)}
              aria-controls="nav-utilities-popover"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors ${
                useSolidSurface
                  ? 'text-ink hover:bg-forest-50 hover:text-forest-800'
                  : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            >
              <span>{lang === 'vi' ? 'Tiện ích' : 'Tools'}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </button>

            <div
              id="nav-utilities-popover"
              {...({ popover: 'auto' } as Record<string, string>)}
              className="bm-popover-panel fixed top-[74px] right-auto left-1/2 w-72 -translate-x-1/2 p-2"
            >
              <button
                type="button"
                onClick={() => {
                  document.getElementById('nav-utilities-popover')?.hidePopover?.()
                  onOpenWeather()
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-forest-50"
              >
                <CloudSun className="mt-0.5 h-4 w-4 shrink-0 text-sunset-600" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-ink">Dự báo biển mây 7 ngày</div>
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
                  <div className="text-xs text-ink-muted">Kiểm tra tình trạng theo mã BM</div>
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
                  onNavigate('/admin')
                }}
                className="mt-1 flex w-full items-start gap-3 rounded-xl border-t border-forest-900/10 px-3 pt-3 pb-2.5 text-left transition-colors hover:bg-forest-50"
              >
                <LayoutDashboard className="mt-0.5 h-4 w-4 shrink-0 text-sunset-600" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-ink">Trang Quản trị Admin</div>
                  <div className="text-xs text-ink-muted">Đơn đặt, quỹ phòng, dự báo mây &amp; review</div>
                </div>
              </button>
            </div>
          </div>
        </nav>

        {/* Right Utilities */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Tìm nhanh toàn trang (Ctrl+K)"
            title="Tìm nhanh toàn trang (Ctrl+K)"
            className={`bm-spring-btn hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition-colors md:inline-flex ${
              useSolidSurface
                ? 'border border-forest-900/12 bg-cloud text-ink hover:bg-forest-50'
                : 'border border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
            }`}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <kbd className="font-mono text-[10px] font-bold opacity-85">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Danh sách đã lưu (${savedCount})`}
            className={`relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition-colors xl:px-3 ${
              useSolidSurface
                ? 'border border-forest-900/10 bg-cloud text-ink hover:bg-forest-50'
                : 'border border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${savedCount > 0 ? 'fill-sunset-500 text-sunset-500' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden xl:inline">{lang === 'vi' ? 'Đã lưu' : 'Saved'}</span>
            {savedCount > 0 && (
              <span className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sunset-500 px-1 text-[11px] font-bold text-white">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Chuyển ngôn ngữ Tiếng Việt / English"
            className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-bold tracking-wide transition-colors ${
              useSolidSurface
                ? 'border border-forest-900/10 bg-white text-ink hover:bg-forest-50'
                : 'border border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
            }`}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLookup}
            className={`hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-bold transition-colors sm:inline-flex ${
              useSolidSurface
                ? 'bg-forest-800 text-white hover:bg-forest-700'
                : 'bg-white text-forest-900 hover:bg-forest-50'
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'vi' ? 'Tra cứu đơn' : 'Track'}</span>
            {bookingCount > 0 && (
              <span className="tabular-nums rounded-full bg-sunset-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {bookingCount}
              </span>
            )}
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sunset-500 text-white shadow-sm transition-colors hover:bg-sunset-600 sm:h-10 sm:w-10 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      {/* Signature thin Sunset-Orange scroll progress bar */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar"
        style={{ '--scroll-progress': scrollProgress } as React.CSSProperties}
      />
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="bm-glass-light mx-auto mt-2 max-w-[1240px] rounded-3xl px-4 pt-3 pb-5 text-ink lg:hidden"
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
            <a
              href="/admin"
              onClick={(e) => handleLinkClick(e, '/admin')}
              aria-current={currentRoute === '/admin' ? 'page' : undefined}
              className={`flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-sm font-semibold ${
                currentRoute === '/admin'
                  ? 'bg-forest-50 text-forest-800'
                  : 'text-sunset-700 hover:bg-forest-50'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span>Quản trị Admin</span>
            </a>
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
              <span>Dự báo mây 7 ngày</span>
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
              <span>Tra cứu đơn ({bookingCount})</span>
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
