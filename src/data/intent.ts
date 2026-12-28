import { DESTINATIONS, PICKUP_FARES } from './travelData.ts'
import type { DestinationId, ServiceCategory, TravelListing } from './travelData.ts'
import { addDays, countNights, parseDay } from './booking.ts'

export interface Intent {
  service?: ServiceCategory
  destination?: DestinationId
  pickupCity?: string
  guests?: number
  checkIn?: string
  nights?: number
  maxPrice?: number
}

/** Bỏ dấu tiếng Việt để "ta xua" khớp "Tà Xùa". */
export const fold = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase()

const SERVICES: [ServiceCategory, RegExp][] = [
  ['combo', /\bcombo\b/],
  ['cabin', /\b(cabin|giuong nam|xe khach)\b/],
  ['motorbike', /\b(xe may|motorbike|pg-?1|xr150|wave)\b/],
  ['homestay', /\b(homestay|bungalow|glamping|phong|cho o)\b/],
  ['tour', /\btour\b/],
]

function findDate(q: string, today: string) {
  if (/\bhom nay\b/.test(q)) return today
  if (/\bngay mai\b/.test(q)) return addDays(today, 1)

  const dayMonth = q.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/)
  if (dayMonth) {
    const [, d, m, y] = dayMonth
    const inYear = (year: number) => `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
    const year = Number(y ?? today.slice(0, 4))
    const date = !y && inYear(year) < today ? inYear(year + 1) : inYear(year)
    return date >= today && !Number.isNaN(parseDay(date)) ? date : undefined
  }

  const weekday = q.match(/\b(?:thu |t)([2-7])\b|\b(chu nhat|cuoi tuan)\b/)
  if (!weekday) return undefined
  const target = weekday[1] ? Number(weekday[1]) - 1 : weekday[2] === 'chu nhat' ? 0 : 6
  const dow = new Date(today).getUTCDay()
  if (/\btuan (sau|toi)\b/.test(q)) {
    const nextMonday = addDays(today, (8 - dow) % 7 || 7)
    return addDays(nextMonday, (target + 6) % 7)
  }
  return addDays(today, (target - dow + 7) % 7 || 7)
}

// Bộ luật từ khóa chạy ngay trên trình duyệt; Jev (server/jev.ts) bổ sung phần luật không hiểu.
export function parseIntent(text: string, today: string): Intent | null {
  const q = fold(text)
  const intent: Intent = {}

  const city = PICKUP_FARES.find((fare) => q.includes(`tu ${fold(fare.city)}`))
  if (city) intent.pickupCity = city.city
  const destination = DESTINATIONS.find((item) => q.includes(fold(item.name)))
  if (destination) intent.destination = destination.id

  // "Hải Phòng" không phải là tìm "phòng"
  const service = SERVICES.find(([, pattern]) => pattern.test(q.replaceAll('hai phong', '')))
  if (service) intent.service = service[0]

  const guests = Number(q.match(/\b(\d{1,2})\s*(nguoi|khach|dua|ban)\b/)?.[1] ?? (/\bcap doi\b/.test(q) ? 2 : 0))
  if (guests >= 1 && guests <= 10) intent.guests = guests

  const checkIn = findDate(q, today)
  if (checkIn) intent.checkIn = checkIn

  const days = q.match(/\b(\d{1,2})\s*ngay\b/)
  const nights = Number(q.match(/\b\d\s*n\s*(\d)\s*d\b/)?.[1] ?? q.match(/\b(\d{1,2})\s*dem\b/)?.[1]
    ?? (days ? Math.max(1, Number(days[1]) - 1) : 0))
  if (nights >= 1 && nights <= 30) intent.nights = nights

  const price = q.match(/(?:\bduoi|\btoi da|<)\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|k|nghin|ngan)(\d)?/)
  if (price) {
    const [, amount, unit, tenth] = price
    const million = unit.startsWith('tr')
    intent.maxPrice = Number(amount.replace(',', '.')) * (million ? 1_000_000 : 1000)
      + (million && tenth ? Number(tenth) * 100_000 : 0)
  }

  return Object.keys(intent).length ? intent : null
}

export function applyIntent<T extends {
  service: ServiceCategory
  destination: DestinationId
  pickupCity: string
  guests: number
  checkIn: string
  checkOut: string
}>(filters: T, intent: Intent): T {
  const checkIn = intent.checkIn ?? filters.checkIn
  const nights = intent.nights ?? Math.max(1, countNights(filters.checkIn, filters.checkOut) || 1)
  return {
    ...filters,
    service: intent.service ?? filters.service,
    destination: intent.destination ?? filters.destination,
    pickupCity: intent.pickupCity ?? filters.pickupCity,
    guests: intent.guests ?? filters.guests,
    checkIn,
    checkOut: intent.checkIn || intent.nights ? addDays(checkIn, nights) : filters.checkOut,
  }
}

export function matchListings(listings: TravelListing[], { service, destination, maxPrice }: Intent) {
  if (!service && !destination && !maxPrice) return []
  return listings.filter((item) =>
    (!service || item.category === service)
    && (!destination || item.destination === destination)
    && (!maxPrice || item.price <= maxPrice))
}

export type IntentView = 'search' | 'weather' | 'lookup' | 'plan' | 'guide'
export interface JevResult {
  view: IntentView
  intent: Intent
  fits: { id: string; score: number }[]
  /** Vị trí trong FAQ_ITEMS nếu câu hỏi trùng một mục hỏi đáp. */
  faq?: number
}

export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatReply {
  reply: string
  /** id dịch vụ để hiện thẻ đặt chỗ */
  listings: string[]
  intent: Intent
  view?: Exclude<IntentView, 'search'>
  engine: 'claude' | 'jev'
}

/** Điều khách ghi rõ (luật) thắng điều Jev suy ra. */
export function mergeIntent(rules: Intent | null, jev: JevResult | null): Intent | null {
  const intent = { ...jev?.intent, ...rules }
  return Object.keys(intent).length ? intent : null
}

export function rankListings(listings: TravelListing[], intent: Intent, jev: JevResult | null) {
  const hard = matchListings(listings, intent)
  if (!jev?.fits.length || intent.service === 'cabin') return hard
  const filtered = intent.service || intent.destination || intent.maxPrice ? hard : listings
  const score = new Map(jev.fits.map((fit) => [fit.id, fit.score]))
  const fitting = filtered.filter((item) => score.has(item.id)).sort((a, b) => score.get(b.id)! - score.get(a.id)!)
  return fitting.length ? fitting : hard
}
