import { addDays, todayInVietnam } from '../data/booking'
import { Calendar, Compass, MapPin, Search, Users } from 'lucide-react'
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
  { id: 'tour', label: 'Tour' },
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
    <div id="lich-trinh" className="bm-editorial-booking bm-editorial-width">
      <search className="bm-editorial-search">
        <form onSubmit={handleSubmit} aria-label="Tìm kiếm dịch vụ du lịch vùng cao">
          {/* Top Category Tabs */}
          <div
            role="group"
            aria-label="Loại dịch vụ du lịch"
            className="bm-editorial-search-tabs no-scrollbar"
          >
            {SERVICE_TABS.map((tab) => {
              const active = filters.service === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, service: tab.id })}
                  className="bm-editorial-search-tab"
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Search Fields Grid */}
          <div className="bm-editorial-search-fields">
            {/* Pickup City */}
            <div className="bm-editorial-search-field">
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

            {/* Destination */}
            <div className="bm-editorial-search-field">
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

            {/* Check-in Date */}
            <div className="bm-editorial-search-field">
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
                type="date" required min={todayInVietnam()}
                value={filters.checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value
                  if (!nextIn) return
                  const nextOut = filters.checkOut > nextIn ? filters.checkOut : addDays(nextIn, 1)
                  onChange({ ...filters, checkIn: nextIn, checkOut: nextOut })
                }}
                className="tabular-nums mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
              />
            </div>

            {/* Check-out Date */}
            <div className="bm-editorial-search-field">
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
                required min={addDays(filters.checkIn, 1)} max={addDays(filters.checkIn, 30)}
                value={filters.checkOut}
                onChange={(e) => onChange({ ...filters, checkOut: e.target.value })}
                className="tabular-nums mt-0.5 w-full bg-transparent text-sm font-bold text-ink focus:outline-none"
              />
            </div>

            {/* Guests */}
            <div className="bm-editorial-search-field">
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

            {/* Primary Sunset Submit Button */}
            <button
              type="submit"
              className="bm-editorial-cta bm-editorial-search-submit"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Tìm chuyến đi</span>
            </button>
          </div>
        </form>
      </search>
    </div>
  )
}
