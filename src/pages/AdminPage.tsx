import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpDown,
  Building2,
  CheckCircle2,
  CloudSun,
  Download,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { addDays, todayInVietnam } from '../data/booking'
import {
  formatVnd,
  type BookingRecord,
  type DestinationId,
  type DestinationInfo,
  type TravelerReview,
  type TravelListing,
} from '../data/travelData'

interface AdminPageProps {
  bookings: BookingRecord[]
  listings: TravelListing[]
  destinations: DestinationInfo[]
  reviews: TravelerReview[]
  onUpdateBookingStatus: (code: string, status: BookingRecord['status']) => void
  onCreateBooking: (record: Omit<BookingRecord, 'code' | 'createdAt'>) => Promise<boolean>
  onDeleteBooking: (code: string) => void
  onUpdateListing: (id: string, patch: Partial<Pick<TravelListing, 'price' | 'roomsLeft' | 'badge'>>) => void
  onAddListing: (listing: TravelListing) => Promise<boolean>
  onDeleteListing: (id: string) => void
  onUpdateDestinationWeather: (
    id: DestinationId,
    patch: {
      currentTemp?: number
      cloudIndex?: number
      bestSpotToday?: string
      day0CloudChance?: number
      day0Tip?: string
    },
  ) => void
  onReplyReview: (reviewId: string, reply: string) => void
  onDeleteReview: (reviewId: string) => void
  onPublishReview: (id: string) => void
  onRefresh: () => void
  onLogout: () => void
  onOpenWeatherRadar: (destId: DestinationId) => void
}

type AdminTab = 'bookings' | 'listings' | 'weather' | 'reviews'
type SortColumn = 'code' | 'customerName' | 'checkIn' | 'totalPrice'

const BOOKING_STATUSES: BookingRecord['status'][] = [
  'Đã tiếp nhận',
  'Đang giữ chỗ',
  'Đã xác nhận',
  'Đã huỷ',
]

const LOCAL_GALLERY_CHOICES = [
  { label: 'Bungalow Biển Mây', url: '/images/stay-cloud-villa.webp' },
  { label: 'Làng Thông Rừng', url: '/images/stay-pine-village.webp' },
  { label: 'Bồn Tắm Gỗ Sunset', url: '/images/stay-retreat-garden.webp' },
  { label: 'Sân Kính Panorama', url: '/images/stay-panorama-deck.webp' },
  { label: 'Lều Dome Săn Mây', url: '/images/stay-cloud-camp.webp' },
  { label: 'Xe Cabin Đêm', url: '/images/exp-night-cabin.webp' },
  { label: 'Xe Máy Đèo Mây', url: '/images/exp-motorbike.webp' },
]

const STATUS_BADGE_MAP: Record<BookingRecord['status'], string> = {
  'Đã xác nhận': 'border-forest-600/25 bg-forest-50 text-forest-800',
  'Đang giữ chỗ': 'border-sunset-400/35 bg-sunset-50 text-sunset-700',
  'Đã tiếp nhận': 'border-rule bg-parchment text-ink',
  'Đã huỷ': 'border-rose-600/25 bg-rose-50 text-rose-800',
}

const COLLATOR = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' })

export function AdminPage({
  bookings,
  listings,
  destinations,
  reviews,
  onUpdateBookingStatus,
  onCreateBooking,
  onDeleteBooking,
  onUpdateListing,
  onAddListing,
  onDeleteListing,
  onUpdateDestinationWeather,
  onReplyReview,
  onDeleteReview,
  onPublishReview,
  onRefresh,
  onLogout,
  onOpenWeatherRadar,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings')

  // Bookings filter + sortable-table state
  const [bookingSearch, setBookingSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | BookingRecord['status']>('all')
  const [sortState, setSortState] = useState<{
    col: SortColumn
    dir: 'ascending' | 'descending'
  }>({ col: 'checkIn', dir: 'descending' })
  const [sortAnnouncement, setSortAnnouncement] = useState('')
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null)
  const [showNewBooking, setShowNewBooking] = useState(false)
  const [newBookingForm, setNewBookingForm] = useState(() => ({
    customerName: '',
    phone: '',
    serviceTitle: listings[0]?.title ?? 'Combo Săn Mây 2N1Đ',
    destinationName: 'Tà Xùa',
    pickupCity: 'Hà Nội',
    checkIn: addDays(todayInVietnam(), 3),
    guests: 2,
    totalPrice: 1850000,
    note: '',
  }))

  const [saving, setSaving] = useState(false)
  const tableRef = useRef<HTMLTableElement>(null)

  // Listings tab state
  const [listingSearch, setListingSearch] = useState('')
  const [showAddListing, setShowAddListing] = useState(false)
  const [newListing, setNewListing] = useState({
    title: '',
    destination: 'taxua' as DestinationId,
    category: 'homestay' as TravelListing['category'],
    location: 'Trung tâm Tà Xùa, Bắc Yên',
    price: 980000,
    roomsLeft: 4,
    image: LOCAL_GALLERY_CHOICES[0].url,
    description: 'View biển mây trực diện, kính 2 lớp kín gió và đệm sưởi ấm áp.',
  })

  // Reviews tab inline reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})

  // KPIs
  const metrics = useMemo(() => {
    const activeBookings = bookings.filter((b) => b.status !== 'Đã huỷ')
    const totalRevenue = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0)
    const confirmedCount = bookings.filter((b) => b.status === 'Đã xác nhận').length
    const pendingCount = bookings.filter(
      (b) => b.status === 'Đã tiếp nhận' || b.status === 'Đang giữ chỗ',
    ).length
    const totalRooms = listings.reduce((sum, l) => sum + l.roomsLeft, 0)
    const avgCloud = Math.round(
      destinations.reduce((sum, d) => sum + d.cloudIndex, 0) / Math.max(1, destinations.length),
    )
    return { totalRevenue, confirmedCount, pendingCount, totalRooms, avgCloud }
  }, [bookings, listings, destinations])

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase()
    const list = bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false
      if (!q) return true
      return (
        b.code.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.serviceTitle.toLowerCase().includes(q)
      )
    })

    const factor = sortState.dir === 'ascending' ? 1 : -1
    return [...list].sort((a, b) => {
      if (sortState.col === 'totalPrice') return factor * (a.totalPrice - b.totalPrice)
      if (sortState.col === 'checkIn') return factor * COLLATOR.compare(a.checkIn, b.checkIn)
      if (sortState.col === 'customerName')
        return factor * COLLATOR.compare(a.customerName, b.customerName)
      return factor * COLLATOR.compare(a.code, b.code)
    })
  }, [bookings, bookingSearch, statusFilter, sortState])

  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase()
    if (!q) return listings
    return listings.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.categoryLabel.toLowerCase().includes(q),
    )
  }, [listings, listingSearch])

  // Wire Invoker Command `--sort` on table + feature-detected click fallback (modern-web-guidance: sortable-table)
  useEffect(() => {
    const table = tableRef.current
    if (!table || activeTab !== 'bookings') return

    const handleButton = (btn: HTMLElement | null) => {
      const col = btn?.dataset.sortCol as SortColumn | undefined
      const label = btn?.textContent?.trim() ?? ''
      if (!col) return
      setSortState((prev) => {
        const nextDir = prev.col === col && prev.dir === 'ascending' ? 'descending' : 'ascending'
        return { col, dir: nextDir }
      })
      setSortAnnouncement(`Đã sắp xếp theo ${label}`)
    }

    const onCommand = (ev: Event) => {
      const cmdEv = ev as Event & { command?: string; source?: HTMLElement }
      if (cmdEv.command === '--sort') {
        handleButton(cmdEv.source ?? null)
      }
    }

    table.addEventListener('command', onCommand)

    const cleanups: (() => void)[] = []
    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      const buttons = table.tHead?.querySelectorAll<HTMLButtonElement>('button[command="--sort"]')
      buttons?.forEach((btn) => {
        const onClick = () => handleButton(btn)
        btn.addEventListener('click', onClick)
        cleanups.push(() => btn.removeEventListener('click', onClick))
      })
    }

    return () => {
      table.removeEventListener('command', onCommand)
      cleanups.forEach((fn) => fn())
    }
  }, [activeTab])

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      bookings,
      listings,
      destinations,
      reviews,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `banmay-admin-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCreateManualBooking = async (event: React.FormEvent) => {
    event.preventDefault()
    if (saving || !newBookingForm.checkIn) return
    setSaving(true)
    const saved = await onCreateBooking({
      ...newBookingForm,
      categoryLabel: 'Đơn thủ công',
      packageName: 'Theo thỏa thuận',
      checkOut: addDays(newBookingForm.checkIn, 1),
      addMotorbike: false,
      addCabinBus: false,
      status: 'Đã xác nhận',
    })
    setSaving(false)
    if (saved) {
      setShowNewBooking(false)
      setNewBookingForm((prev) => ({ ...prev, customerName: '', phone: '', note: '' }))
    }
  }

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving || !newListing.title.trim()) return
    const catLabels: Record<TravelListing['category'], string> = {
      combo: 'Combo săn mây',
      homestay: 'Homestay view mây',
      motorbike: 'Thuê xe máy',
      tour: 'Tour bản địa',
      food: 'Ẩm thực vùng cao',
    }
    const created: TravelListing = {
      id: `custom-${Date.now()}`,
      title: newListing.title.trim(),
      destination: newListing.destination,
      location: newListing.location.trim(),
      category: newListing.category,
      categoryLabel: catLabels[newListing.category],
      badge: 'Mới mở bán',
      description: newListing.description.trim(),
      fullDescription: newListing.description.trim(),
      price: Math.max(100000, newListing.price),
      unit: newListing.category === 'homestay' ? '/đêm' : '/khách',
      rating: 5.0,
      reviewCount: 1,
      roomsLeft: Math.max(0, newListing.roomsLeft),
      image: newListing.image,
      gallery: [newListing.image],
      amenities: ['View biển mây', 'Xác nhận trực tiếp', 'Không phụ thu ẩn'],
      packages: [
        {
          id: `pkg-${Date.now()}`,
          name: 'Gói tiêu chuẩn',
          detail: 'Bao gồm toàn bộ tiện ích cơ bản và hỗ trợ điều phối 24/7',
          price: Math.max(100000, newListing.price),
        },
      ],
      coordinates: '21°16′B · 104°26′Đ',
    }
    setSaving(true)
    const saved = await onAddListing(created)
    setSaving(false)
    if (saved) {
      setShowAddListing(false)
      setNewListing((prev) => ({ ...prev, title: '' }))
    }
  }

  return (
    <div className="min-h-dvh bg-cloud pt-[84px] pb-16 text-ink">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
        {/* Top Operations Header */}
        <section className="rounded-2xl border border-rule bg-surface p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Quản trị vận hành BảnMây Travel
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                Mọi thay đổi về đơn đặt, giá phòng, số lượng phòng trống, dự báo biển mây và phản hồi đánh giá đều cập nhật tức thì lên giao diện khách.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rule bg-cloud px-4 text-xs font-semibold text-ink transition-colors hover:bg-parchment"
              >
                <Download className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                <span>Xuất dữ liệu JSON</span>
              </button>
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rose-600/25 bg-rose-50 px-4 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Làm mới dữ liệu</span>
              </button>
              <button type="button" onClick={onLogout}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rule px-4 text-xs font-semibold">
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Đăng xuất
              </button>
            </div>
          </div>

          {/* 4 Operational KPI Cards */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-rule bg-cloud/65 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Giá trị đơn hoạt động</span>
                <TrendingUp className="h-4 w-4 text-sunset-600" aria-hidden="true" />
              </div>
              <div className="tabular-nums mt-2 font-mono text-2xl font-semibold text-ink">
                {formatVnd(metrics.totalRevenue)}
              </div>
              <div className="mt-1 text-[11px] text-ink-muted">
                Từ {bookings.filter((b) => b.status !== 'Đã huỷ').length} đơn chưa huỷ
              </div>
            </div>

            <div className="rounded-xl border border-rule bg-cloud/65 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Đơn đặt chỗ</span>
                <Package className="h-4 w-4 text-forest-700" aria-hidden="true" />
              </div>
              <div className="tabular-nums mt-2 font-mono text-2xl font-semibold text-ink">
                {bookings.length}{' '}
                <span className="font-sans text-xs font-medium text-forest-700">
                  ({metrics.confirmedCount} đã chốt)
                </span>
              </div>
              <div className="mt-1 text-[11px] text-ink-muted">
                {metrics.pendingCount} đơn đang chờ điều phối xác nhận
              </div>
            </div>

            <div className="rounded-xl border border-rule bg-cloud/65 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Dịch vụ &amp; Quỹ phòng</span>
                <Building2 className="h-4 w-4 text-forest-700" aria-hidden="true" />
              </div>
              <div className="tabular-nums mt-2 font-mono text-2xl font-semibold text-ink">
                {listings.length} mục
              </div>
              <div className="mt-1 text-[11px] text-ink-muted">
                Tổng sức chứa {metrics.totalRooms} phòng / suất
              </div>
            </div>

            <div className="rounded-xl border border-forest-800 bg-forest-800 p-4 text-white">
              <div className="flex items-center justify-between text-xs font-medium text-white/75">
                <span>Chỉ số biển mây 4 vùng</span>
                <CloudSun className="h-4 w-4 text-sunrise" aria-hidden="true" />
              </div>
              <div className="tabular-nums mt-2 font-mono text-2xl font-semibold text-sunrise">
                TB {metrics.avgCloud}%
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-forest-100/80">
                <span>Tà Xùa: {destinations[0]?.cloudIndex ?? 92}%</span>
                <button
                  type="button"
                  onClick={() => onOpenWeatherRadar('taxua')}
                  className="font-bold text-sunrise underline hover:text-white"
                >
                  Xem Radar
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Admin Section Tabs */}
        <div
          role="tablist"
          aria-label="Phân khu quản trị"
          className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {[
            { id: 'bookings' as const, label: `Đơn đặt chỗ (${bookings.length})`, icon: Package },
            { id: 'listings' as const, label: `Homestay & Dịch vụ (${listings.length})`, icon: Building2 },
            { id: 'weather' as const, label: 'Radar thời tiết & Biển mây', icon: CloudSun },
            { id: 'reviews' as const, label: `Đánh giá khách (${reviews.length})`, icon: MessageSquare },
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-forest-800 text-surface'
                    : 'border border-rule bg-surface text-ink hover:bg-parchment'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* TAB 1: BOOKINGS MANAGEMENT */}
        {activeTab === 'bookings' && (
          <section className="mt-5 rounded-2xl border border-rule bg-surface p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <div className="relative min-w-[220px] flex-1 max-w-sm">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Tìm mã BM, tên khách, SĐT..."
                    aria-label="Tìm kiếm đơn đặt"
                    className="h-10 w-full rounded-lg border border-rule bg-cloud/70 pr-4 pl-10 text-xs font-medium text-ink"
                  />
                </div>

                <select
                  aria-label="Lọc trạng thái đơn"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | BookingRecord['status'])
                  }
                  className="h-10 rounded-lg border border-rule bg-cloud/70 px-3.5 text-xs font-semibold text-ink"
                >
                  <option value="all">Tất cả trạng thái</option>
                  {BOOKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowNewBooking((v) => !v)}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-sunset-500 px-4 text-xs font-semibold text-white transition-colors hover:bg-sunset-600"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{showNewBooking ? 'Đóng form tạo đơn' : 'Tạo đơn thủ công'}</span>
              </button>
            </div>

            {/* Inline Quick-Create Manual Booking Form */}
            {showNewBooking && (
              <form
                onSubmit={handleCreateManualBooking}
                className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-forest-800/15 bg-white/90 p-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <label className="text-xs font-semibold text-ink-muted">
                  Họ tên khách *
                  <input
                    required
                    type="text"
                    value={newBookingForm.customerName}
                    onChange={(e) =>
                      setNewBookingForm((p) => ({ ...p, customerName: e.target.value }))
                    }
                    placeholder="Nguyễn Minh Anh"
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Số điện thoại *
                  <input
                    required
                    type="tel"
                    value={newBookingForm.phone}
                    onChange={(e) => setNewBookingForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="0912 345 678"
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Dịch vụ đặt
                  <select
                    value={newBookingForm.serviceTitle}
                    onChange={(e) =>
                      setNewBookingForm((p) => ({ ...p, serviceTitle: e.target.value }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  >
                    {listings.map((l) => (
                      <option key={l.id} value={l.title}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Ngày đi
                  <input
                    type="date"
                    value={newBookingForm.checkIn}
                    onChange={(e) => setNewBookingForm((p) => ({ ...p, checkIn: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Số khách
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newBookingForm.guests}
                    onChange={(e) =>
                      setNewBookingForm((p) => ({ ...p, guests: Number(e.target.value) || 1 }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Tổng tiền (VNĐ)
                  <input
                    type="number"
                    step={1}
                    min={100000}
                    value={newBookingForm.totalPrice}
                    onChange={(e) =>
                      setNewBookingForm((p) => ({ ...p, totalPrice: Number(e.target.value) || 0 }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="admin-new-booking-note"
                    className="block text-xs font-semibold text-ink-muted"
                  >
                    Ghi chú điều phối
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      id="admin-new-booking-note"
                      type="text"
                      value={newBookingForm.note}
                      onChange={(e) => setNewBookingForm((p) => ({ ...p, note: e.target.value }))}
                      placeholder="Đón khách tại Phố Cổ, giữ tầng 1..."
                      className="h-10 flex-1 rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-medium text-ink"
                    />
                    <button
                      type="submit" disabled={saving}
                      className="h-10 shrink-0 rounded-xl bg-forest-800 px-4 text-xs font-extrabold text-white hover:bg-forest-700"
                    >
                      Lưu đơn
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Visually hidden sort status live region (modern-web-guidance: sortable-table) */}
            <div role="status" className="visually-hidden">
              {sortAnnouncement}
            </div>

            {/* Responsive + Sortable Bookings Table */}
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="admin-bookings-caption"
              className="bm-table-wrapper mt-4 rounded-2xl border border-forest-900/10 bg-white/82"
            >
              <table id="admin-bookings-table" ref={tableRef} className="bm-admin-table text-left text-xs">
                <caption id="admin-bookings-caption" className="visually-hidden">
                  Danh sách đơn đặt chỗ BảnMây Travel
                </caption>
                <thead className="bg-forest-50/95 text-[11px] font-bold tracking-wider text-forest-900 uppercase backdrop-blur-md">
                  <tr>
                    <th
                      scope="col"
                      aria-sort={sortState.col === 'code' ? sortState.dir : undefined}
                      className="border-b border-forest-900/10"
                    >
                      <button
                        type="button"
                        data-sort-col="code"
                        aria-description="Sortable"
                        {...({
                          commandfor: 'admin-bookings-table',
                          command: '--sort',
                        } as Record<string, string>)}
                        className="flex min-h-[42px] w-full items-center gap-1.5 px-4 py-2.5 text-left font-bold uppercase hover:bg-forest-100/70"
                      >
                        <span>Mã đơn</span>
                        <ArrowUpDown
                          aria-hidden="true"
                          className="bm-sort-icon h-3.5 w-3.5 opacity-45 transition-transform"
                        />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortState.col === 'customerName' ? sortState.dir : undefined}
                      className="border-b border-forest-900/10"
                    >
                      <button
                        type="button"
                        data-sort-col="customerName"
                        aria-description="Sortable"
                        {...({
                          commandfor: 'admin-bookings-table',
                          command: '--sort',
                        } as Record<string, string>)}
                        className="flex min-h-[42px] w-full items-center gap-1.5 px-4 py-2.5 text-left font-bold uppercase hover:bg-forest-100/70"
                      >
                        <span>Khách hàng</span>
                        <ArrowUpDown
                          aria-hidden="true"
                          className="bm-sort-icon h-3.5 w-3.5 opacity-45 transition-transform"
                        />
                      </button>
                    </th>
                    <th scope="col" className="border-b border-forest-900/10 px-4 py-2.5">
                      Dịch vụ & Điểm đón
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortState.col === 'checkIn' ? sortState.dir : undefined}
                      className="border-b border-forest-900/10"
                    >
                      <button
                        type="button"
                        data-sort-col="checkIn"
                        aria-description="Sortable"
                        {...({
                          commandfor: 'admin-bookings-table',
                          command: '--sort',
                        } as Record<string, string>)}
                        className="flex min-h-[42px] w-full items-center gap-1.5 px-4 py-2.5 text-left font-bold uppercase hover:bg-forest-100/70"
                      >
                        <span>Ngày đi</span>
                        <ArrowUpDown
                          aria-hidden="true"
                          className="bm-sort-icon h-3.5 w-3.5 opacity-45 transition-transform"
                        />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortState.col === 'totalPrice' ? sortState.dir : undefined}
                      className="border-b border-forest-900/10"
                    >
                      <button
                        type="button"
                        data-sort-col="totalPrice"
                        aria-description="Sortable"
                        {...({
                          commandfor: 'admin-bookings-table',
                          command: '--sort',
                        } as Record<string, string>)}
                        className="flex min-h-[42px] w-full items-center gap-1.5 px-4 py-2.5 text-left font-bold uppercase hover:bg-forest-100/70"
                      >
                        <span>Tổng tiền</span>
                        <ArrowUpDown
                          aria-hidden="true"
                          className="bm-sort-icon h-3.5 w-3.5 opacity-45 transition-transform"
                        />
                      </button>
                    </th>
                    <th scope="col" className="border-b border-forest-900/10 px-4 py-2.5">
                      Trạng thái
                    </th>
                    <th scope="col" className="border-b border-forest-900/10 px-4 py-2.5 text-right">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-900/8">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-sm text-ink-muted">
                        Không có đơn đặt nào khớp bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.code} className="transition-colors hover:bg-forest-50/45">
                        <th scope="row" className="bg-white/95 px-4 py-3.5 font-mono font-extrabold text-forest-800">
                          {b.code}
                          <div className="mt-0.5 font-sans text-[10px] font-medium text-ink-muted">
                            {b.createdAt}
                          </div>
                        </th>
                        <td data-label="Khách hàng" className="px-4 py-3.5">
                          <div className="text-right sm:text-left">
                            <div className="font-bold text-ink">{b.customerName}</div>
                            <div className="tabular-nums text-[11px] text-ink-muted">{b.phone}</div>
                          </div>
                        </td>
                        <td data-label="Dịch vụ" className="max-w-[260px] px-4 py-3.5">
                          <div className="text-right sm:text-left">
                            <div className="font-semibold text-ink">{b.serviceTitle}</div>
                            <div className="mt-0.5 text-[11px] text-ink-muted">
                              {b.pickupCity} → {b.destinationName} · {b.guests} khách
                            </div>
                            {b.note && (
                              <div className="mt-1 text-[11px] italic text-forest-700">
                                Ghi chú: {b.note}
                              </div>
                            )}
                          </div>
                        </td>
                        <td
                          data-label="Ngày đi"
                          data-value={b.checkIn}
                          className="tabular-nums whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-ink"
                        >
                          {b.checkIn}
                        </td>
                        <td
                          data-label="Tổng tiền"
                          data-value={b.totalPrice}
                          className="tabular-nums whitespace-nowrap px-4 py-3.5 font-mono font-extrabold text-forest-900"
                        >
                          {formatVnd(b.totalPrice)}
                        </td>
                        <td data-label="Trạng thái" className="px-4 py-3.5">
                          <select
                            aria-label={`Trạng thái đơn ${b.code}`}
                            value={b.status}
                            onChange={(e) =>
                              onUpdateBookingStatus(
                                b.code,
                                e.target.value as BookingRecord['status'],
                              )
                            }
                            className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${STATUS_BADGE_MAP[b.status]}`}
                          >
                            {BOOKING_STATUSES.map((st) => (
                              <option key={st} value={st} disabled={
                                (b.status === 'Đã huỷ' && st !== b.status)
                                || (b.status === 'Đã xác nhận' && st !== b.status && st !== 'Đã huỷ')
                              }>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td data-label="Thao tác" className="px-4 py-3.5 text-right">
                          {confirmDeleteCode === b.code ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBooking(b.code)
                                  setConfirmDeleteCode(null)
                                }}
                                className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                              >
                                Xác nhận xoá
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCode(null)}
                                className="rounded-full border border-forest-900/15 bg-white px-2.5 py-1 text-[11px] font-bold text-ink"
                              >
                                Huỷ
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCode(b.code)}
                              aria-label={`Xoá đơn ${b.code}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-500/20 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: LISTINGS & INVENTORY MANAGEMENT */}
        {activeTab === 'listings' && (
          <section className="bm-glass-light mt-5 rounded-[26px] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative max-w-sm flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={listingSearch}
                  onChange={(e) => setListingSearch(e.target.value)}
                  placeholder="Tìm tên homestay, combo, khu vực..."
                  aria-label="Tìm dịch vụ"
                  className="h-10 w-full rounded-full border border-forest-900/12 bg-white pr-4 pl-10 text-xs font-medium text-ink"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowAddListing((v) => !v)}
                className="bm-spring-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-forest-800 px-4 text-xs font-extrabold text-white hover:bg-forest-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{showAddListing ? 'Đóng form thêm mới' : 'Thêm homestay / dịch vụ'}</span>
              </button>
            </div>

            {showAddListing && (
              <form
                onSubmit={handleCreateListing}
                className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-forest-800/15 bg-white/92 p-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <label className="text-xs font-semibold text-ink-muted">
                  Tên dịch vụ / Homestay *
                  <input
                    required
                    type="text"
                    value={newListing.title}
                    onChange={(e) => setNewListing((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Bungalow Đồi Mây Tà Xùa"
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Vùng cao
                  <select
                    value={newListing.destination}
                    onChange={(e) =>
                      setNewListing((p) => ({ ...p, destination: e.target.value as DestinationId }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} · {d.province}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Phân loại
                  <select
                    value={newListing.category}
                    onChange={(e) =>
                      setNewListing((p) => ({
                        ...p,
                        category: e.target.value as TravelListing['category'],
                      }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  >
                    <option value="homestay">Homestay view mây</option>
                    <option value="combo">Combo săn mây</option>
                    <option value="motorbike">Thuê xe máy</option>
                    <option value="tour">Tour bản địa</option>
                    <option value="food">Ẩm thực vùng cao</option>
                  </select>
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Giá niêm yết (VNĐ)
                  <input
                    type="number"
                    step={1}
                    min={100000}
                    value={newListing.price}
                    onChange={(e) =>
                      setNewListing((p) => ({ ...p, price: Number(e.target.value) || 0 }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Số phòng / suất trống
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={newListing.roomsLeft}
                    onChange={(e) =>
                      setNewListing((p) => ({ ...p, roomsLeft: Number(e.target.value) || 0 }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  />
                </label>
                <label className="text-xs font-semibold text-ink-muted">
                  Ảnh đại diện
                  <select
                    value={newListing.image}
                    onChange={(e) => setNewListing((p) => ({ ...p, image: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-bold text-ink"
                  >
                    {LOCAL_GALLERY_CHOICES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label
                    htmlFor="admin-new-listing-desc"
                    className="block text-xs font-semibold text-ink-muted"
                  >
                    Mô tả ngắn
                  </label>
                  <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                    <input
                      id="admin-new-listing-desc"
                      type="text"
                      value={newListing.description}
                      onChange={(e) =>
                        setNewListing((p) => ({ ...p, description: e.target.value }))
                      }
                      className="h-10 flex-1 rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-medium text-ink"
                    />
                    <button
                      type="submit" disabled={saving}
                      className="h-10 shrink-0 rounded-xl bg-sunset-500 px-5 text-xs font-extrabold text-white hover:bg-sunset-600"
                    >
                      Đăng lên trang khách
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {filteredListings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/85 bg-white/82 p-3.5 sm:flex-row sm:items-center"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    width={120}
                    height={90}
                    className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-28"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[10px] font-bold text-forest-800">
                          {item.categoryLabel}
                        </span>
                        <h3 className="mt-1 text-sm font-extrabold text-ink">{item.title}</h3>
                        <p className="text-[11px] text-ink-muted">{item.location}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteListing(item.id)}
                        aria-label={`Xoá ${item.title}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rose-500/20 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                        <span>Giá:</span>
                        <input
                          type="number"
                          step={1}
                          min={50000}
                          key={item.price}
                          defaultValue={item.price}
                          onBlur={(event) => {
                            const price = event.target.valueAsNumber
                            if (!event.target.validity.valid || !Number.isInteger(price)) {
                              event.target.value = String(item.price)
                            } else if (price !== item.price) onUpdateListing(item.id, { price })
                          }}
                          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }}
                          className="tabular-nums h-8 w-28 rounded-lg border border-forest-900/15 bg-white px-2 font-mono text-xs font-bold text-forest-900"
                        />
                      </label>

                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                        <span>Sức chứa:</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateListing(item.id, { roomsLeft: Math.max(0, item.roomsLeft - 1) })
                          }
                          aria-label={`Giảm phòng trống ${item.title}`}
                          className="h-7 w-7 rounded-lg border border-forest-900/15 bg-white font-bold text-ink hover:bg-forest-50"
                        >
                          −
                        </button>
                        <span className="tabular-nums min-w-[24px] text-center font-mono text-xs font-extrabold text-forest-800">
                          {item.roomsLeft}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateListing(item.id, { roomsLeft: item.roomsLeft + 1 })
                          }
                          aria-label={`Tăng phòng trống ${item.title}`}
                          className="h-7 w-7 rounded-lg border border-forest-900/15 bg-white font-bold text-ink hover:bg-forest-50"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: LIVE CLOUD FORECAST & WEATHER CONTROL */}
        {activeTab === 'weather' && (
          <section className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {destinations.map((dest) => (
              <div
                key={dest.id}
                className="relative overflow-hidden rounded-[26px] border border-white/60 bg-forest-night p-5 text-white shadow-[0_14px_36px_rgba(10,32,23,0.18)]"
              >
                <img
                  src={dest.heroImage}
                  alt={dest.name}
                  width={600}
                  height={320}
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-forest-night/85 via-forest-900/75 to-forest-night/90"
                />

                <div className="bm-glass-dark bm-liquid-sheen relative z-10 rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] font-bold tracking-wider text-sunrise uppercase">
                        {dest.province} · {dest.altitudeM}M
                      </div>
                      <h3 className="text-lg font-extrabold text-white">{dest.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenWeatherRadar(dest.id)}
                      className="bm-glass-pill rounded-full px-3 py-1.5 text-[11px] font-bold text-sunrise hover:bg-white/20"
                    >
                      Mở Radar Glass →
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <label className="text-[11px] font-semibold text-forest-100/85">
                      Nhiệt độ mô phỏng (°C)
                      <input
                        type="number"
                        min={-2}
                        max={35}
                        key={dest.currentTemp}
                        defaultValue={dest.currentTemp}
                        onBlur={(e) =>
                          onUpdateDestinationWeather(dest.id, {
                            currentTemp: Number(e.target.value),
                          })
                        }
                        className="tabular-nums mt-1 h-9 w-full rounded-xl border border-white/20 bg-black/30 px-3 font-mono text-sm font-bold text-white"
                      />
                    </label>

                    <label className="text-[11px] font-semibold text-forest-100/85">
                      Xác suất biển mây mô phỏng ({dest.cloudIndex}%)
                      <input
                        type="range"
                        min={20}
                        max={100}
                        key={dest.cloudIndex}
                        defaultValue={dest.cloudIndex}
                        onBlur={(e) => {
                          const v = Number(e.target.value)
                          onUpdateDestinationWeather(dest.id, {
                            cloudIndex: v,
                            day0CloudChance: v,
                          })
                        }}
                        className="mt-2.5 w-full cursor-pointer"
                      />
                    </label>
                  </div>

                  <label className="mt-3 block text-[11px] font-semibold text-forest-100/85">
                    Điểm săn mây đẹp nhất hôm nay
                    <input
                      type="text"
                      key={dest.bestSpotToday}
                      defaultValue={dest.bestSpotToday}
                      onBlur={(e) =>
                        onUpdateDestinationWeather(dest.id, { bestSpotToday: e.target.value })
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-white/20 bg-black/30 px-3 text-xs font-semibold text-white"
                    />
                  </label>

                  <label className="mt-3 block text-[11px] font-semibold text-forest-100/85">
                    Gợi ý săn mây hiển thị trong Radar
                    <input
                      type="text"
                      key={dest.forecast[0]?.tip}
                      defaultValue={dest.forecast[0]?.tip ?? ''}
                      onBlur={(e) =>
                        onUpdateDestinationWeather(dest.id, { day0Tip: e.target.value })
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-white/20 bg-black/30 px-3 text-xs text-white"
                    />
                  </label>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* TAB 4: REVIEWS MODERATION */}
        {activeTab === 'reviews' && (
          <section className="bm-glass-light mt-5 space-y-3.5 rounded-[26px] p-5 sm:p-6">
            {reviews.length === 0 && <p>Chưa có đánh giá.</p>}
            {reviews.map((rev) => {
              const draft = replyDrafts[rev.id] ?? rev.hostReply ?? ''
              return (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-white/85 bg-white/82 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-ink">{rev.author}</span>
                        <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[10px] font-bold text-forest-800">
                          {rev.rating.toFixed(1)}★ · {rev.tag}
                        </span>
                        <span className="text-[11px] text-ink-muted">{rev.date}</span>
                        {rev.pending && <span className="text-xs text-sunset-800">Chờ duyệt</span>}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink">{rev.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteReview(rev.id)}
                      aria-label={`Xoá đánh giá của ${rev.author}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-500/20 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    {rev.pending && <button type="button" onClick={() => onPublishReview(rev.id)}
                      className="h-9 rounded-xl border border-rule px-4 text-xs font-bold">Duyệt đăng</button>}
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                      }
                      placeholder="Nhập phản hồi chính thức từ đội ngũ BảnMây..."
                      aria-label={`Phản hồi đánh giá của ${rev.author}`}
                      className="h-9 flex-1 rounded-xl border border-forest-900/12 bg-white px-3 text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => onReplyReview(rev.id, draft)}
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-forest-800 px-4 text-xs font-bold text-white hover:bg-forest-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lưu phản hồi</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </div>
    </div>
  )
}
