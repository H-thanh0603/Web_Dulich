import { Calendar, Compass, MapPin, Moon, Search, Users } from 'lucide-react'
import {
  DESTINATIONS,
  PICKUP_FARES,
  type DestinationId,
  type ServiceCategory,
} from '../data/travelData'

export interface SearchFilters {
  service: ServiceCategory
  pickupCity: string
  destination: DestinationId
  tripSlot: 'night' | 'morning'
  checkIn: string
  checkOut: string
  guests: number
}

interface BookingSearchBarProps {
  filters: SearchFilters
  onChange: (next: SearchFilters) => void
  onSubmitSearch: (filters: SearchFilters) => void
}

const SERVICE_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'combo', label: 'Combo' },
  { id: 'cabin', label: 'Xe cabin' },
  { id: 'homestay', label: 'Homestay' },
  { id: 'motorbike', label: 'Thuê xe máy' },
  { id: 'tour', label: 'Tour bản địa' },
]

export function BookingSearchBar({
  filters,
  onChange,
  onSubmitSearch,
}: BookingSearchBarProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmitSearch(filters)
  }

  return (
    <div
      className="bm-hero-in relative z-20 mx-auto -mt-[96px] max-w-[1240px] px-4 sm:px-6 lg:px-10"
      style={{ '--d': '0.18s', '--dy': '12px' } as React.CSSProperties}
    >
      <search className="bm-glass-light bm-liquid-sheen block rounded-[26px] p-4 sm:p-5">
        <form onSubmit={handleSubmit} aria-label="Tìm kiếm dịch vụ du lịch vùng cao">
          {/* Top Category Pill Tabs */}
          <div
            role="tablist"
            aria-label="Loại dịch vụ du lịch"
            className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {SERVICE_TABS.map((tab) => {
              const active = filters.service === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChange({ ...filters, service: tab.id })}
                  className={`bm-spring-btn min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-forest-800 text-white shadow-sm'
                      : 'text-ink-muted hover:bg-white/75 hover:text-forest-800'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Search Fields Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.15fr_1.05fr_1fr_1fr_0.75fr_auto]">
            {/* Pickup City */}
            <div className="flex flex-col justify-center rounded-2xl border border-white/80 bg-white/72 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors focus-within:border-forest-600 focus-within:bg-white">
              <label
                htmlFor="bm-pickup"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted"
              >
                <MapPin className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                <span>Điểm xuất phát</span>
              </label>
              <select
                id="bm-pickup"
                name="pickupCity"
                value={filters.pickupCity}
                onChange={(e) => onChange({ ...filters, pickupCity: e.target.value })}
                className="mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
              >
                {PICKUP_FARES.map((fare) => (
                  <option key={fare.city} value={fare.city}>
                    {fare.city} · {fare.roundTripK}k
                  </option>
                ))}
              </select>
            </div>

            {/* Destination OR Trip Slot */}
            {filters.service === 'cabin' ? (
              <div className="flex flex-col justify-center rounded-2xl border border-white/80 bg-white/72 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors focus-within:border-forest-600 focus-within:bg-white">
                <label
                  htmlFor="bm-slot"
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted"
                >
                  <Moon className="h-3.5 w-3.5 text-sunset-600" aria-hidden="true" />
                  <span>Chuyến xe đi</span>
                </label>
                <select
                  id="bm-slot"
                  name="tripSlot"
                  value={filters.tripSlot}
                  onChange={(e) =>
                    onChange({ ...filters, tripSlot: e.target.value as 'night' | 'morning' })
                  }
                  className="mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
                >
                  <option value="night">Chuyến tối (21:00)</option>
                  <option value="morning">Chuyến sáng (07:30)</option>
                </select>
              </div>
            ) : (
              <div className="flex flex-col justify-center rounded-2xl border border-white/80 bg-white/72 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors focus-within:border-forest-600 focus-within:bg-white">
                <label
                  htmlFor="bm-dest"
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted"
                >
                  <Compass className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                  <span>Vùng cao điểm đến</span>
                </label>
                <select
                  id="bm-dest"
                  name="destination"
                  value={filters.destination}
                  onChange={(e) =>
                    onChange({ ...filters, destination: e.target.value as DestinationId })
                  }
                  className="mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
                >
                  {DESTINATIONS.map((dest) => (
                    <option key={dest.id} value={dest.id}>
                      {dest.name} · {dest.province}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Check-in Date */}
            <div className="flex flex-col justify-center rounded-2xl border border-white/80 bg-white/72 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors focus-within:border-forest-600 focus-within:bg-white">
              <label
                htmlFor="bm-checkin"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted"
              >
                <Calendar className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                <span>Ngày đi</span>
              </label>
              <input
                id="bm-checkin"
                name="checkIn"
                type="date"
                value={filters.checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value
                  const nextOut =
                    filters.checkOut && filters.checkOut > nextIn ? filters.checkOut : nextIn
                  onChange({ ...filters, checkIn: nextIn, checkOut: nextOut })
                }}
                className="tabular-nums mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
              />
            </div>

            {/* Check-out Date */}
            <div className="flex flex-col justify-center rounded-2xl border border-white/80 bg-white/72 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors focus-within:border-forest-600 focus-within:bg-white">
              <label
                htmlFor="bm-checkout"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted"
              >
                <Calendar className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                <span>Ngày về</span>
              </label>
              <input
                id="bm-checkout"
                name="checkOut"
                type="date"
                min={filters.checkIn}
                value={filters.checkOut}
                onChange={(e) => onChange({ ...filters, checkOut: e.target.value })}
                className="tabular-nums mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
              />
            </div>

            {/* Guests */}
            <div className="flex flex-col justify-center rounded-2xl border border-white/80 bg-white/72 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors focus-within:border-forest-600 focus-within:bg-white">
              <label
                htmlFor="bm-guests"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted"
              >
                <Users className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                <span>Số khách</span>
              </label>
              <select
                id="bm-guests"
                name="guests"
                value={filters.guests}
                onChange={(e) => onChange({ ...filters, guests: Number(e.target.value) })}
                className="tabular-nums mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} khách
                  </option>
                ))}
              </select>
            </div>

            {/* Primary Sunset Orange Submit Button */}
            <button
              type="submit"
              className="bm-cta-sheen inline-flex min-h-[56px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-sunset-500 px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(249,115,22,0.32)] transition-colors hover:bg-sunset-600 active:translate-y-px"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Xem chỗ trống</span>
            </button>
          </div>
        </form>
      </search>
    </div>
  )
}
