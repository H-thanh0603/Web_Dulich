import { CHECKIN_SPOTS, DESTINATIONS, PICKUP_FARES } from './travelData.ts'
import type { BookingRecord, DestinationId, TravelListing } from './travelData.ts'

export const CABIN_PODS = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10',
  'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10'] as const

export const BIKE_FARES = {
  wave: { name: 'Honda Wave RSX 110cc' },
  pg1: { name: 'Yamaha PG-1 Scrambler' },
  xr150: { name: 'Honda XR150L Cào Cào' },
} as const

export const STAY_TIERS = [
  { id: 'budget', label: 'Homestay bản địa', perNightPerPerson: 260000, desc: 'Phòng gỗ ấm áp trung tâm' },
  { id: 'cloud-view', label: 'Bungalow view mây', perNightPerPerson: 420000, desc: 'Cửa kính tràn viền, đệm sưởi' },
  { id: 'retreat', label: 'Retreat & Glamping', perNightPerPerson: 690000, desc: 'Bồn tắm gỗ / lò sưởi củi' },
] as const

export type StayTier = typeof STAY_TIERS[number]['id']
export type Plan = {
  destinationId: DestinationId
  days: number
  guests: number
  pickupCity: string
  tier: StayTier
  includeMotorbike: boolean
  spotIds: string[]
}

export type Offer =
  | { kind: 'listing'; id: string }
  | { kind: 'cabin'; destinationId: DestinationId; city: string; pods: string[] }
  | { kind: 'cabin-combo'; destinationId: DestinationId; city: string }
  | { kind: 'bike'; id: string; model: keyof typeof BIKE_FARES; quantity: number; days: number }
  | ({ kind: 'plan' } & Plan)

export type BookingListing = TravelListing & { offer?: Offer }

export interface BookingRequest {
  offer: Offer
  packageId: string
  pickupCity: string
  checkIn: string
  checkOut: string
  guests: number
  addMotorbike: boolean
  addCabinBus: boolean
  customerName: string
  phone: string
  note: string
  quotedTotal: number
  requestId: string
}

export type PublicBooking = Omit<BookingRecord, 'phone' | 'customerName' | 'note'>
export type Catalog = { listings: TravelListing[]; destinations: typeof DESTINATIONS; reviews: import('./travelData.ts').TravelerReview[] }
export type AdminData = Catalog & { bookings: BookingRecord[] }

export function todayInVietnam() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
}

export function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10)
}

export function parseDay(date: string) {
  const timestamp = Date.parse(date)
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(timestamp)
    && new Date(timestamp).toISOString().slice(0, 10) === date ? timestamp : NaN
}

export function countNights(checkIn: string, checkOut: string) {
  return (parseDay(checkOut) - parseDay(checkIn)) / 86400000
}

export function normalizePhone(value: string) {
  const number = value.trim().replace(/[\s.-]/g, '').replace(/^\+84/, '0')
  return /^0\d{9}$/.test(number) ? number : ''
}

export function planBudget(plan: Pick<Plan, 'pickupCity' | 'days' | 'tier' | 'includeMotorbike' | 'guests'>) {
  const fare = PICKUP_FARES.find((item) => item.city === plan.pickupCity)
  const tier = STAY_TIERS.find((item) => item.id === plan.tier)
  if (!fare || !tier) return null

  const nights = plan.days - 1
  const cabinPerPerson = fare.roundTripK * 1000
  const stayPerPerson = tier.perNightPerPerson * nights
  const motorbikePerPerson = plan.includeMotorbike ? Math.round(190000 * plan.days / Math.min(2, plan.guests)) : 120000
  const foodAndEntryPerPerson = 240000 * plan.days
  const perPerson = cabinPerPerson + stayPerPerson + motorbikePerPerson + foodAndEntryPerPerson
  return { nights, cabinPerPerson, stayPerPerson, motorbikePerPerson, foodAndEntryPerPerson,
    perPerson, groupTotal: perPerson * plan.guests, tierLabel: tier.label }
}

export function getOfferListing(offer: Offer, listings: TravelListing[]): BookingListing | null {
  if (offer.kind === 'listing') return listings.find((item) => item.id === offer.id) ?? null
  if (offer.kind === 'bike') {
    const listing = listings.find((item) => item.id === offer.id && item.category === 'motorbike')
    const model = BIKE_FARES[offer.model]
    const selected = listing?.packages.find((item) => item.id === offer.model)
    if (!listing || !model || !selected) return null
    return { ...listing, offer, title: `Thuê ${model.name}`, price: selected.price,
      packages: [{ ...selected, name: `${model.name} · ${offer.quantity} xe` }] }
  }

  const destination = DESTINATIONS.find((item) => item.id === offer.destinationId)
  if (!destination) return null
  const city = offer.kind === 'plan' ? offer.pickupCity : offer.city
  const fare = PICKUP_FARES.find((item) => item.city === city)
  if (!fare) return null
  const location = `${city} ↔ ${destination.name}`
  const common = { offer, destination: destination.id, location, category: 'combo' as const,
    description: 'Nhân viên sẽ liên hệ xác nhận dịch vụ.', fullDescription: 'Gửi yêu cầu để xác nhận lịch và dịch vụ theo chuyến.',
    unit: '/khách', rating: 0, reviewCount: 0, roomsLeft: 0, image: destination.heroImage,
    gallery: [destination.heroImage], amenities: [], coordinates: destination.coords }

  if (offer.kind === 'plan') {
    const budget = planBudget(offer)
    if (!budget) return null
    const title = `Lịch trình ${destination.name} ${offer.days}N${budget.nights}Đ`
    const spots = CHECKIN_SPOTS.filter((spot) => offer.spotIds.includes(spot.id)).map((spot) => spot.name)
    return { ...common, id: `plan-${destination.id}`, title, categoryLabel: 'Lịch trình riêng', price: budget.perPerson,
      packages: [{ id: 'plan', name: title, detail: [budget.tierLabel, ...spots].join(' · '), price: budget.perPerson }] }
  }

  const route = { ...common, image: '/images/exp-night-cabin.webp', gallery: ['/images/exp-night-cabin.webp', destination.heroImage] }
  if (offer.kind === 'cabin') {
    const label = `Khoang ${offer.pods.join(', ')}`
    return { ...route, id: `cabin-${location}-${label}`, title: `Xe cabin ${location} · ${label}`,
      categoryLabel: 'Xe cabin đêm', price: fare.roundTripK * 1000,
      packages: [{ id: 'pod-ticket', name: `Vé khứ hồi · ${label}`, detail: fare.pickupPoint, price: fare.roundTripK * 1000 },
        { id: 'pod-combo', name: `Xe cabin + homestay · ${label}`, detail: 'Gói 2 ngày 1 đêm', price: fare.comboBaseK * 1000 }] }
  }

  const title = `Combo Xe Cabin ${location} 2N1Đ`
  return { ...route, id: `cabin-combo-${location}`, title, categoryLabel: 'Combo xe cabin', price: fare.comboBaseK * 1000,
    packages: [{ id: 'combo-city-std', name: 'Combo tiêu chuẩn', detail: fare.pickupPoint, price: fare.comboBaseK * 1000 },
      { id: 'combo-city-bike', name: 'Combo cabin + xe máy', detail: 'Kèm xe máy tại homestay', price: fare.comboBaseK * 1000 + 180000 }] }
}

export function bookingPrice(listing: BookingListing, packagePrice: number, nights: number, guests: number,
  pickupCity: string, addCabinBus: boolean, addMotorbike: boolean) {
  const quantity = listing.offer?.kind === 'bike' ? listing.offer.quantity : 1
  const base = listing.category === 'homestay' ? packagePrice * nights * Math.ceil(guests / 2)
    : listing.category === 'motorbike' ? packagePrice * nights * quantity : packagePrice * guests
  const fare = PICKUP_FARES.find((item) => item.city === pickupCity)
  const cabin = addCabinBus && listing.category !== 'combo' ? (fare?.roundTripK ?? 0) * 1000 * guests : 0
  const bike = addMotorbike && listing.category !== 'motorbike' ? 180000 * nights * Math.ceil(guests / 2) : 0
  const discount = cabin || bike ? Math.round((base + cabin + bike) * 0.05) : 0
  return { base, cabin, bike, discount, total: base + cabin + bike - discount }
}
