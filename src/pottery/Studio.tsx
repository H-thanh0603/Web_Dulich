import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, CalendarDays, CalendarCheck, Check, ChevronDown, Compass, Hand, Layers, Menu, Paintbrush, RotateCw, X } from 'lucide-react'
import { GlazeLibrary, StudioFaq, StudioGuide } from './ExploreStudio'
import {
  addDays, articles, bookDemo, formatDate, formatFilterDate, formatPrice, imageUrl, readBookings, remaining,
  upcomingSlots, workshops, type Article, type Booking, type Slot, type Technique, type Workshop,
} from './studio'

const links = [
  { href: '#buoi-lam-gom', label: 'Buổi làm gốm' },
  { href: '#thu-vien-men', label: 'Thư viện men' },
  { href: '#kham-pha-xuong', label: 'Khám phá xưởng' },
  { href: '#nhat-ky-xuong', label: 'Nhật ký' },
]
const cardImage = (workshop: Workshop) => imageUrl(workshop.id === 'wheel' ? 'wheel-card' : workshop.image)
const techniqueIcons = { wheel: RotateCw, hand: Hand, paint: Paintbrush }
const groupSizes = Array.from({ length: 8 }, (_, index) => index + 1)
const emptyFilters = { technique: '' as Technique | '', date: '', guests: 2 }

function Wordmark() {
  return <a className="wordmark" href="#dau-trang" aria-label="Đất & Lửa, đầu trang">
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M24.6 26.5c-4 3.1-14.1 3.9-18.8-2.2C.2 17 5.9 7.8 13.1 5c7.4-2.9 15.4 1 15 8-.3 4.8-4.7 9.3-10.3 9.3-4.3 0-7.6-2.6-7.1-6.5.4-3.2 3-5.4 6.1-5.6 2.9-.2 4.9 1.3 4.7 3.6-.1 1.9-2.1 3-4 2.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
    <span>Đất &amp; Lửa</span>
  </a>
}

function Header({ bookingCount, onHistory }: { bookingCount: number; onHistory: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 32)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return <header className="site-header" data-solid={scrolled || menuOpen} onKeyDown={(event) => {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false)
      document.getElementById('menu-toggle')?.focus()
    }
  }}>
    <div className="header-inner wrap">
      <Wordmark />
      <nav id="site-nav" className="site-nav" aria-label="Điều hướng chính" data-open={menuOpen}>
        {links.map(({ href, label }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <button className="icon-button history-trigger" type="button" aria-label="Lịch của bạn" onClick={() => { setMenuOpen(false); onHistory() }}>
          <CalendarCheck size={20} />
          {bookingCount > 0 && <span aria-hidden="true">{bookingCount}</span>}
        </button>
        <a className="button header-book" href="#tim-lich" onClick={() => setMenuOpen(false)}>Đặt lịch <ArrowUpRight size={17} /></a>
        <button id="menu-toggle" className="icon-button menu-toggle" type="button" aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'} aria-expanded={menuOpen} aria-controls="site-nav" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </div>
  </header>
}

function Hero({ active, next, onSelect, onFind, onBook }: {
  active: Workshop; next?: Slot; onSelect: (id: Technique) => void; onFind: (id: Technique) => void;
  onBook: (slot: Slot, trigger: HTMLButtonElement) => void;
}) {
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-photos" aria-hidden="true">
      {workshops.map((workshop, index) => <img
        key={workshop.id} src={imageUrl(workshop.id === 'wheel' ? 'atelier' : workshop.image)} alt="" data-active={active.id === workshop.id} data-workshop={workshop.id}
        fetchPriority={index === 0 ? 'high' : 'low'} width={index === 0 ? 1600 : 768} height={index === 0 ? 900 : 512}
      />)}
    </div>
    <div className="hero-content wrap">
      <div className="hero-main">
        <div className="hero-copy" key={active.id}>
          <p className="eyebrow"><Compass size={16} /> Xưởng gốm thủ công</p>
          <h1 id="hero-title">{active.headline[0]} <em>{active.headline[1]}</em></h1>
          <p className="hero-intro">{active.intro}</p>
          <div className="hero-actions">
            <a href="#tim-lich" className="button primary" onClick={() => onFind(active.id)}>Tìm buổi làm gốm <ArrowDownRight size={19} /></a>
            <a href="#kham-pha-xuong" className="button hero-ghost">Khám phá xưởng <ArrowUpRight size={17} /></a>
          </div>
        </div>
        {next && <button className="hero-next" type="button" onClick={(event) => onBook(next, event.currentTarget)}>
          <CalendarDays size={21} />
          <span><small>Buổi gần nhất · {active.name}</small><strong>{formatDate(next.date)} · {active.time}</strong></span>
          <ArrowUpRight className="next-arrow" size={17} />
        </button>}
      </div>
      <div className="scenes" role="group" aria-label="Chọn kỹ thuật làm gốm">
        {workshops.map((workshop) => <button key={workshop.id} className="scene" type="button" aria-pressed={active.id === workshop.id} onClick={() => onSelect(workshop.id)}>
          <img src={cardImage(workshop)} alt="" width="96" height="66" />
          <span><strong>{workshop.name}</strong><small>{workshop.minutes} phút · {workshop.title}</small></span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>)}
      </div>
    </div>
  </section>
}

function Dialog({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return <dialog className="studio-dialog" ref={dialog} aria-labelledby="dialog-title" onClose={onClose}>
    <div className="dialog-inner">
      <button type="button" className="icon-button dialog-close" aria-label="Đóng cửa sổ" onClick={() => dialog.current?.close()}><X size={22} /></button>
      {children}
    </div>
  </dialog>
}

function BookingDialog({ workshop, slots, bookings, guests, initialSlot, onUpdate, onClose }: {
  workshop: Workshop; slots: Slot[]; bookings: Booking[]; guests: number; initialSlot?: string;
  onUpdate: (bookings: Booking[]) => void; onClose: () => void;
}) {
  const [party, setParty] = useState(guests)
  const [slotId, setSlotId] = useState(initialSlot ?? '')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState<{ code: string; slot: Slot } | null>(null)
  const eligibleSlots = slots.filter((slot) => remaining(slot, bookings) >= party)
  const selected = eligibleSlots.find((slot) => slot.id === slotId) ?? eligibleSlots[0]

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || pending || confirmed) return
    setPending(true)
    setError('')
    try {
      const result = await bookDemo(selected, party)
      onUpdate(result.bookings)
      if (result.code) setConfirmed({ code: result.code, slot: selected })
      if (result.error) setError(result.error)
    } catch {
      setError('Trình duyệt không lưu được lịch thử. Hãy kiểm tra cài đặt lưu trữ và thử lại.')
    } finally {
      setPending(false)
    }
  }

  return <Dialog onClose={onClose}>
    {confirmed ? <div className="confirmation" role="status">
      <Check size={30} aria-hidden="true" />
      <h2 id="dialog-title">Đã lưu lịch thử</h2>
      <p>{workshop.title} · {party} người</p>
      <p>{formatDate(confirmed.slot.date)} · {workshop.time}</p>
      <p className="booking-code">{confirmed.code}</p>
      <p>Lịch được lưu trên trình duyệt này.</p>
      <button className="button primary" type="button" onClick={onClose}>Hoàn tất</button>
    </div> : <>
      <p className="eyebrow">{workshop.name}</p>
      <h2 id="dialog-title">{workshop.title}</h2>
      <p>{workshop.minutes} phút · {formatPrice(workshop.price)}/người</p>
      <form className="booking-form" onSubmit={confirm}>
        <fieldset disabled={pending}>
          <label htmlFor="booking-guests">Số người</label>
          <select id="booking-guests" value={party} onChange={(event) => { setParty(Number(event.target.value)); setError('') }}>
            {groupSizes.filter((size) => size <= workshop.capacity).map((size) => <option key={size} value={size}>{size} người</option>)}
          </select>
          <label htmlFor="booking-slot">Buổi còn chỗ</label>
          <select id="booking-slot" required value={selected?.id ?? ''} onChange={(event) => { setSlotId(event.target.value); setError('') }}>
            {!selected && <option value="">Không còn suất cho nhóm này</option>}
            {eligibleSlots.map((slot) => <option key={slot.id} value={slot.id}>{formatDate(slot.date)} · {workshop.time} · {remaining(slot, bookings)} chỗ</option>)}
          </select>
        </fieldset>
        {selected && <p className="pickup-date">Dự kiến nhận gốm {formatDate(addDays(selected.date, workshop.firingDays)).toLocaleLowerCase('vi')}.</p>}
        <p className="booking-total"><span>Tổng tiền</span><strong>{formatPrice(workshop.price * party)}</strong></p>
        <p className="booking-note">Lịch mô phỏng được lưu trên thiết bị. Bạn sẽ không bị tính phí.</p>
        {error && <p className="booking-error" role="alert">{error}</p>}
        <button className="button primary" disabled={!selected || pending}>{pending ? 'Đang lưu…' : 'Xác nhận đặt thử'} <ArrowUpRight size={17} /></button>
      </form>
    </>}
  </Dialog>
}

function BookingHistory({ bookings, onClose }: { bookings: Booking[]; onClose: () => void }) {
  return <Dialog onClose={onClose}>
    <h2 id="dialog-title">Lịch của bạn</h2>
    <p>Các buổi đặt thử đã lưu trong trình duyệt này.</p>
    {bookings.length > 0 ? <ul className="booking-history">
      {bookings.toReversed().map(({ code, slotId, guests }) => {
        const workshop = workshops.find(({ id }) => slotId.startsWith(`${id}-`))
        if (!workshop) return null
        const date = slotId.slice(-10)
        return <li key={code}>
          <strong>{workshop.title}</strong>
          <p>{formatDate(date)} · {workshop.time} · {guests} người</p>
          <small>Mã {code}</small>
        </li>
      })}
    </ul> : <div className="booking-history-empty">
      <p>Bạn chưa đặt buổi nào.</p>
      <a className="button primary" href="#tim-lich" onClick={onClose}>Tìm buổi làm gốm <ArrowDownRight size={17} /></a>
    </div>}
  </Dialog>
}

export function Studio() {
  const [active, setActive] = useState<Technique>('wheel')
  const [filters, setFilters] = useState(emptyFilters)
  const [applied, setApplied] = useState(emptyFilters)
  const [slots] = useState(upcomingSlots)
  const [bookings, setBookings] = useState(readBookings)
  const [booking, setBooking] = useState<{ workshop: Workshop; date: string; initialSlot?: string } | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [article, setArticle] = useState<Article | null>(null)
  const [filterVisible, setFilterVisible] = useState(false)
  const filterForm = useRef<HTMLFormElement>(null)
  const bookingTrigger = useRef<HTMLButtonElement>(null)
  const resultsHeading = useRef<HTMLHeadingElement>(null)
  const heroWorkshop = workshops.find((workshop) => workshop.id === active) ?? workshops[0]
  const availableDates = [...new Set(slots.map((slot) => slot.date))]
  const matchingSlots = slots.filter((slot) => !applied.date || applied.date === slot.date)
  const next = slots.find((slot) => slot.workshop.id === active && remaining(slot, bookings) >= applied.guests)
  const availableSlots = matchingSlots.filter((slot) => remaining(slot, bookings) >= applied.guests)
  const results = workshops.filter((workshop) => (!applied.technique || workshop.id === applied.technique) && (
    availableSlots.some((slot) => slot.workshop.id === workshop.id)
  ))
  const filtered = Boolean(applied.technique || applied.date || applied.guests !== emptyFilters.guests)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setFilterVisible(entry.isIntersecting))
    if (filterForm.current) observer.observe(filterForm.current)
    const syncBookings = () => setBookings(readBookings())
    window.addEventListener('storage', syncBookings)
    return () => {
      observer.disconnect()
      window.removeEventListener('storage', syncBookings)
    }
  }, [])

  function presetTechnique(technique: Technique) {
    setFilters((previous) => ({ ...previous, technique }))
  }

  function filterResults(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setApplied(filters)
    resultsHeading.current?.focus({ preventScroll: true })
    resultsHeading.current?.scrollIntoView({ block: 'start' })
  }

  function resetFilters() {
    setFilters(emptyFilters)
    setApplied(emptyFilters)
    resultsHeading.current?.focus({ preventScroll: true })
  }

  function bookSlot(slot: Slot, trigger: HTMLButtonElement) {
    bookingTrigger.current = trigger
    setBooking({ workshop: slot.workshop, date: '', initialSlot: slot.id })
  }

  function closeBooking() {
    setBooking(null)
    requestAnimationFrame(() => {
      if (bookingTrigger.current?.isConnected) bookingTrigger.current.focus()
      else resultsHeading.current?.focus()
    })
  }

  return <div id="dau-trang" className="pottery-site">
    <a className="skip-link" href="#noi-dung">Bỏ qua điều hướng</a>
    <Header bookingCount={bookings.length} onHistory={() => setHistoryOpen(true)} />
    <main id="noi-dung">
      <Hero active={heroWorkshop} next={next} onSelect={setActive} onFind={presetTechnique} onBook={bookSlot} />
      <div className="wrap class-area">
        <form className="filters" id="tim-lich" ref={filterForm} onSubmit={filterResults} aria-label="Tìm lịch làm gốm">
          <div className="filter-techniques" role="group" aria-label="Kỹ thuật">
            <button type="button" aria-pressed={!filters.technique} onClick={() => setFilters({ ...filters, technique: '' })}><Layers size={17} /> Tất cả</button>
            {workshops.map((workshop) => {
              const Icon = techniqueIcons[workshop.id]
              return <button type="button" key={workshop.id} aria-pressed={filters.technique === workshop.id} onClick={() => presetTechnique(workshop.id)}><Icon size={17} /> {workshop.name}</button>
            })}
          </div>
          <label className="filter-field">
            <span>Ngày</span>
            <select value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })}>
              <option value="">Mọi ngày</option>
              {availableDates.map((date) => <option value={date} key={date}>{formatFilterDate(date)}</option>)}
            </select>
            <CalendarDays size={17} aria-hidden="true" />
          </label>
          <label className="filter-field">
            <span>Số người</span>
            <select value={filters.guests} onChange={(event) => setFilters({ ...filters, guests: Number(event.target.value) })}>
              {groupSizes.map((size) => <option value={size} key={size}>{size} người</option>)}
            </select>
            <ChevronDown size={17} aria-hidden="true" />
          </label>
          <div className="filter-summary">
            <small>Giá mỗi người</small>
            <strong>{filters.technique ? formatPrice(workshops.find((workshop) => workshop.id === filters.technique)!.price) : `Từ ${formatPrice(workshops[2].price)}`}</strong>
          </div>
          <button type="submit" className="button primary filter-submit">Xem lịch trống <ArrowUpRight size={17} /></button>
        </form>
        <section id="buoi-lam-gom" className="class-section" aria-labelledby="classes-heading">
          <div className="section-heading">
            <h2 id="classes-heading" ref={resultsHeading} tabIndex={-1}>Chọn buổi làm gốm</h2>
            {filtered ? <button className="text-link" type="button" onClick={resetFilters}>Xóa bộ lọc <X size={16} /></button>
              : <p>Mỗi kỹ thuật cho bạn một cách làm quen với đất. Chọn một buổi để xem lịch và ngày nhận gốm.</p>}
          </div>
          <div className="filter-status" role="status">{filtered && `${results.length} lớp phù hợp · ${applied.guests} người${applied.date ? ` · ${formatDate(applied.date)}` : ''}`}</div>
          {results.length ? <div className="class-grid">
            {results.map((workshop) => {
              const first = availableSlots.find((slot) => slot.workshop.id === workshop.id)!
              return <article className="workshop" key={workshop.id}>
                <button className="class-cover" type="button" aria-label={`Chọn lịch ${workshop.name}`} onClick={(event) => {
                  bookingTrigger.current = event.currentTarget
                  setBooking({ workshop, date: applied.date })
                }}>
                  <img className="class-photo" src={cardImage(workshop)} alt="" width="768" height="512" loading="lazy" />
                  <span className="class-cover-text">
                    <span>{workshop.name} <span aria-hidden="true">·</span> {workshop.minutes} phút</span>
                    <strong>{workshop.title}</strong>
                  </span>
                  <ArrowUpRight size={21} />
                </button>
                <div className="workshop-details">
                  <p>{workshop.description}</p>
                  <p className="class-date"><CalendarDays size={17} /> {formatDate(first.date)} · {workshop.time} · {remaining(first, bookings)} chỗ</p>
                  <div className="class-bottom">
                    <span><strong>{formatPrice(workshop.price)}</strong><small> / người</small></span>
                    <span className="class-pickup">Nhận gốm sau khoảng {workshop.firingDays / 7} tuần</span>
                  </div>
                </div>
              </article>
            })}
          </div> : <div className="empty-results">
            <h3>Không có buổi phù hợp</h3>
            <p>Thử một ngày khác hoặc thay đổi số người.</p>
            <button className="button outline" type="button" onClick={resetFilters}>Xem tất cả buổi</button>
          </div>}
        </section>
      </div>
      <StudioGuide slots={slots} bookings={bookings} guests={applied.guests} onBook={bookSlot} />
      <GlazeLibrary onFind={presetTechnique} />
      <section className="journal wrap" id="nhat-ky-xuong" aria-labelledby="journal-heading">
        <h2 id="journal-heading">Nhật ký xưởng</h2>
        <div className="journal-grid">
          {articles.map((entry) => <article key={entry.id}>
            <img src={entry.image === 'wheel' ? cardImage(workshops[0]) : imageUrl(entry.image)} alt="" width="768" height="512" loading="lazy" />
            <div>
              <p className="eyebrow">{entry.category}</p>
              <h3>{entry.title}</h3>
              <p>{entry.intro}</p>
              <button className="text-link" type="button" aria-label={`Đọc bài ${entry.title}`} onClick={() => setArticle(entry)}>Đọc bài <ArrowUpRight size={17} /></button>
            </div>
          </article>)}
        </div>
      </section>
      <StudioFaq />
    </main>
    <footer className="site-footer">
      <div className="footer-inner wrap">
        <Wordmark />
        <p>Website mẫu · Lịch và giá minh họa</p>
        <a className="text-link" href="#tim-lich">Tìm lịch làm gốm <ArrowUpRight size={17} /></a>
      </div>
    </footer>
    {!filterVisible && <div className="mobile-book"><a className="button primary" href="#tim-lich">Xem lịch trống <ArrowDownRight size={17} /></a></div>}
    {booking && <BookingDialog workshop={booking.workshop} slots={slots.filter((slot) => slot.workshop.id === booking.workshop.id && (!booking.date || slot.date === booking.date))} initialSlot={booking.initialSlot} bookings={bookings} guests={applied.guests} onClose={closeBooking} onUpdate={setBookings} />}
    {historyOpen && <BookingHistory bookings={bookings} onClose={() => setHistoryOpen(false)} />}
    {article && <Dialog onClose={() => setArticle(null)}>
      <p className="eyebrow">{article.category}</p>
      <h2 id="dialog-title">{article.title}</h2>
      <div className="article-copy">{article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    </Dialog>}
  </div>
}
