import { closeSync, mkdirSync, openSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { DESTINATIONS, PICKUP_FARES, TRAVEL_LISTINGS, CHECKIN_SPOTS } from '../src/data/travelData.ts'
import type { BookingRecord, DestinationInfo, TravelListing, TravelerReview } from '../src/data/travelData.ts'
import {
  addDays, BIKE_FARES, bookingPrice, CABIN_PODS, countNights, getOfferListing, normalizePhone,
  STAY_TIERS, todayInVietnam,
} from '../src/data/booking.ts'
import type { Offer, PublicBooking } from '../src/data/booking.ts'

export class InputError extends Error {
  readonly status: number

  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InputError('Dữ liệu không hợp lệ.')
  return value as Record<string, unknown>
}

function text(value: unknown, max: number, min = 1) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new InputError('Kiểm tra các trường bắt buộc và độ dài nội dung.')
  }
  return value.trim()
}

function int(value: unknown, min: number, max: number) {
  if (!Number.isInteger(value) || Number(value) < min || Number(value) > max) throw new InputError('Giá trị số không hợp lệ.')
  return Number(value)
}

function flag(value: unknown) {
  if (typeof value !== 'boolean') throw new InputError('Lựa chọn không hợp lệ.')
  return value
}

function city(value: unknown) {
  const fare = PICKUP_FARES.find((item) => item.city === value)
  if (!fare) throw new InputError('Điểm xuất phát không hợp lệ.')
  return fare.city
}

function destination(value: unknown) {
  const item = DESTINATIONS.find((entry) => entry.id === value)
  if (!item) throw new InputError('Điểm đến không hợp lệ.')
  return item.id
}

function days(input: Record<string, unknown>, requireFuture = true) {
  const checkIn = text(input.checkIn, 10)
  const checkOut = text(input.checkOut, 10)
  const nights = countNights(checkIn, checkOut)
  if (!(nights >= 1 && nights <= 30) || (requireFuture && (checkIn < todayInVietnam() || checkIn > addDays(todayInVietnam(), 365)))) {
    throw new InputError('Chọn ngày đi hợp lệ và ngày về sau ngày đi, tối đa 30 đêm.')
  }
  return { checkIn, checkOut, nights }
}

function contacts(input: Record<string, unknown>) {
  const phone = normalizePhone(text(input.phone, 25))
  if (!phone) throw new InputError('Số điện thoại Việt Nam chưa hợp lệ.')
  return { customerName: text(input.customerName, 100, 2), phone, note: text(input.note ?? '', 1000, 0) }
}

function offerFrom(raw: unknown): Offer {
  const input = object(raw)
  if (input.kind === 'listing') return { kind: 'listing', id: text(input.id, 100) }
  if (input.kind === 'cabin-combo') {
    return { kind: 'cabin-combo', city: city(input.city), destinationId: destination(input.destinationId) }
  }
  if (input.kind === 'cabin') {
    if (!Array.isArray(input.pods) || input.pods.length < 1 || input.pods.length > 10
      || !input.pods.every((pod) => CABIN_PODS.includes(pod)) || new Set(input.pods).size !== input.pods.length) {
      throw new InputError('Chọn từ 1 đến 10 khoang hợp lệ.')
    }
    return { kind: 'cabin', pods: [...input.pods].sort(), city: city(input.city), destinationId: destination(input.destinationId) }
  }
  if (input.kind === 'bike') {
    const model = text(input.model, 10)
    if (!Object.hasOwn(BIKE_FARES, model)) throw new InputError('Dòng xe không hợp lệ.')
    return { kind: 'bike', id: text(input.id, 100), model: model as keyof typeof BIKE_FARES,
      quantity: int(input.quantity, 1, 10), days: int(input.days, 1, 30) }
  }
  if (input.kind === 'plan') {
    const tier = STAY_TIERS.find((item) => item.id === input.tier)
    if (!tier || !Array.isArray(input.spotIds) || input.spotIds.length > CHECKIN_SPOTS.length
      || !input.spotIds.every((id) => CHECKIN_SPOTS.some((item) => item.id === id))) {
      throw new InputError('Lịch trình không hợp lệ.')
    }
    return { kind: 'plan', tier: tier.id, spotIds: [...new Set<string>(input.spotIds)], days: int(input.days, 2, 4),
      guests: int(input.guests, 1, 10), pickupCity: city(input.pickupCity), destinationId: destination(input.destinationId),
      includeMotorbike: flag(input.includeMotorbike) }
  }
  throw new InputError('Dịch vụ không hợp lệ.')
}

type Allocation = { resource: string; day: string; units: number; capacity: number }
type OrderRow = { record: string; requestBody: string | null }
type ReviewRow = { data: string; published: number }
const statuses: BookingRecord['status'][] = ['Đã tiếp nhận', 'Đang giữ chỗ', 'Đã xác nhận', 'Đã huỷ']

function publicOrder(record: BookingRecord): PublicBooking {
  const { phone: _phone, customerName: _customerName, note: _note, ...visible } = record
  return visible
}

export function openStore(file: string) {
  if (file !== ':memory:') {
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
    closeSync(openSync(file, 'a', 0o600))
  }
  const db = new DatabaseSync(file, { timeout: 5000 })
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS catalog (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, data TEXT NOT NULL, published INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS orders (
      code TEXT PRIMARY KEY, created INTEGER NOT NULL, phone TEXT NOT NULL, status TEXT NOT NULL,
      record TEXT NOT NULL, request_id TEXT UNIQUE, request_body TEXT, expires INTEGER
    );
    CREATE TABLE IF NOT EXISTS allocation (
      code TEXT NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
      resource TEXT NOT NULL, day TEXT NOT NULL, units INTEGER NOT NULL,
      PRIMARY KEY (code, resource, day)
    );
    CREATE INDEX IF NOT EXISTS allocation_resource_day ON allocation(resource, day);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, credential TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
  `)
  db.prepare('INSERT OR IGNORE INTO catalog VALUES (1, ?)').run(JSON.stringify({
    listings: TRAVEL_LISTINGS.map((item) => ({ ...item, rating: 0, reviewCount: 0 })),
    destinations: DESTINATIONS,
  }))

  function transaction<T>(work: () => T): T {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = work()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  function catalog(includePending = false) {
    const { data } = db.prepare('SELECT data FROM catalog WHERE id = 1').get() as { data: string }
    const saved = JSON.parse(data) as { listings: TravelListing[]; destinations: DestinationInfo[] }
    const entries = db.prepare('SELECT data, published FROM reviews WHERE published = 1 OR ? ORDER BY rowid DESC')
      .all(Number(includePending)) as ReviewRow[]
    return { ...saved, reviews: entries.map((item) => ({
      ...JSON.parse(item.data) as TravelerReview, pending: item.published === 0,
    })) }
  }

  function currentOrder(row: OrderRow) {
    return JSON.parse(row.record) as BookingRecord
  }

  function expireOrders() {
    db.prepare("UPDATE orders SET status = 'Đã huỷ', record = json_set(record, '$.status', 'Đã huỷ'), expires = NULL WHERE expires <= ?")
      .run(Date.now())
  }

  function adminData() {
    expireOrders()
    const bookings = (db.prepare('SELECT record FROM orders ORDER BY created DESC').all() as OrderRow[]).map(currentOrder)
    return { ...catalog(true), bookings }
  }

  function used(resource: string, day: string, except = '') {
    const row = db.prepare(`SELECT COALESCE(SUM(a.units), 0) AS units FROM allocation a JOIN orders o ON o.code = a.code
      WHERE a.resource = ? AND a.day = ? AND o.status <> 'Đã huỷ' AND (o.expires IS NULL OR o.expires > ?) AND o.code <> ?`)
      .get(resource, day, Date.now(), except) as { units: number }
    return row.units
  }

  function availability(input: Record<string, unknown>) {
    const { checkIn, nights } = days(input)
    return Object.fromEntries(catalog().listings.map((listing) => {
      const daily = Array.from({ length: nights }, (_, offset) =>
        listing.roomsLeft - used(`listing:${listing.id}`, addDays(checkIn, offset)))
      return [listing.id, Math.max(0, Math.min(...daily))]
    }))
  }

  function cabinResources(cityName: string, dest: string, pod: string) {
    return [`cabin:${cityName}:${dest}:out:${pod}`, `cabin:${cityName}:${dest}:return:${pod}`]
  }

  function occupied(input: Record<string, unknown>) {
    const origin = city(input.city)
    const dest = destination(input.destination)
    const { checkIn, checkOut } = days(input)
    return CABIN_PODS.filter((pod) => {
      const [outbound, inbound] = cabinResources(origin, dest, pod)
      return used(outbound, checkIn) > 0 || used(inbound, checkOut) > 0
    })
  }

  function checkCapacity(allocations: Allocation[], except = '') {
    for (const slot of allocations) {
      if (used(slot.resource, slot.day, except) + slot.units > slot.capacity) {
        throw new InputError('Không đủ chỗ cho lựa chọn này. Vui lòng đổi ngày, số lượng hoặc khoang.', 409)
      }
    }
  }

  function allocationsFor(offer: Offer, listing: TravelListing, checkIn: string, checkOut: string, nights: number, guests: number) {
    if (offer.kind === 'cabin') {
      return offer.pods.flatMap((pod) => {
        const [outbound, inbound] = cabinResources(offer.city, offer.destinationId, pod)
        return [{ resource: outbound, day: checkIn, units: 1, capacity: 1 },
          { resource: inbound, day: checkOut, units: 1, capacity: 1 }]
      })
    }
    if (offer.kind !== 'listing' && offer.kind !== 'bike') return []
    const units = offer.kind === 'bike' ? offer.quantity : listing.category === 'homestay' ? Math.ceil(guests / 2)
      : listing.category === 'motorbike' ? 1 : guests
    return Array.from({ length: nights }, (_, offset) => ({
      resource: `listing:${listing.id}`, day: addDays(checkIn, offset), units, capacity: listing.roomsLeft,
    }))
  }

  function insertOrder(record: Omit<BookingRecord, 'code' | 'createdAt'>,
    requestId: string | null, requestBody: string | null, allocations: Allocation[]) {
    const now = Date.now()
    const code = `BM-${randomBytes(16).toString('hex').toUpperCase()}`
    const saved = { ...record, code, createdAt: new Date(now).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) }
    db.prepare('INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(code, now, saved.phone, saved.status, JSON.stringify(saved), requestId, requestBody,
        allocations.length ? now + 86400000 : null)
    const reserve = db.prepare('INSERT INTO allocation VALUES (?, ?, ?, ?)')
    for (const item of allocations) reserve.run(code, item.resource, item.day, item.units)
    return saved
  }

  function book(input: Record<string, unknown>) {
    const offer = offerFrom(input.offer)
    const { checkIn, checkOut, nights } = days(input)
    const requestId = text(input.requestId, 36)
    if (!/^[a-f0-9-]{36}$/i.test(requestId)) throw new InputError('Mã yêu cầu không hợp lệ.')
    const requestBody = createHash('sha256').update(JSON.stringify(input)).digest('hex')
    return transaction(() => {
      expireOrders()
      const previous = db.prepare('SELECT record, request_body AS requestBody FROM orders WHERE request_id = ?')
        .get(requestId) as OrderRow | undefined
      if (previous) {
        if (previous.requestBody !== requestBody) throw new InputError('Yêu cầu đã thay đổi. Vui lòng gửi lại.', 409)
        return publicOrder(currentOrder(previous))
      }
      const listing = getOfferListing(offer, catalog().listings)
      const selectedPackage = listing?.packages.find((item) => item.id === input.packageId)
      if (!listing || !selectedPackage) throw new InputError('Dịch vụ hoặc gói đã thay đổi. Hãy mở lại bảng giá.', 409)
      const guests = int(input.guests, 1, 10)
      const pickupCity = city(input.pickupCity)
      const addCabinBus = listing.category !== 'combo' && flag(input.addCabinBus)
      const addMotorbike = listing.category !== 'motorbike' && offer.kind !== 'plan' && flag(input.addMotorbike)
      const contact = contacts(input)
      const lockedCity = offer.kind === 'plan' ? offer.pickupCity : offer.kind === 'cabin' || offer.kind === 'cabin-combo' ? offer.city : pickupCity
      if (lockedCity !== pickupCity
        || (offer.kind === 'cabin' && guests !== offer.pods.length)
        || (offer.kind === 'cabin-combo' && nights !== 1)
        || (offer.kind === 'cabin' && selectedPackage.id === 'pod-combo' && nights !== 1)
        || (offer.kind === 'bike' && nights !== offer.days)
        || (offer.kind === 'plan' && (nights !== offer.days - 1 || guests !== offer.guests))) {
        throw new InputError('Ngày đi, điểm xuất phát hoặc số khách không khớp gói đã chọn.')
      }
      const totalPrice = bookingPrice(listing, selectedPackage.price, nights, guests, pickupCity, addCabinBus, addMotorbike).total
      if (input.quotedTotal !== totalPrice) throw new InputError('Giá đã cập nhật. Hãy tải lại trang để kiểm tra giá mới.', 409)
      const pending = db.prepare("SELECT count(*) AS n FROM orders WHERE phone = ? AND status IN ('Đã tiếp nhận', 'Đang giữ chỗ')")
        .get(contact.phone) as { n: number }
      if (pending.n >= 5) throw new InputError('Số điện thoại này đang có nhiều yêu cầu chờ xử lý.', 429)
      const allocations = allocationsFor(offer, listing, checkIn, checkOut, nights, guests)
      checkCapacity(allocations)
      const dest = DESTINATIONS.find((item) => item.id === listing.destination)!
      return publicOrder(insertOrder({
        ...contact, serviceTitle: listing.title, categoryLabel: listing.categoryLabel, packageName: selectedPackage.name,
        destinationName: `${dest.name} · ${dest.province}`, pickupCity, checkIn, checkOut,
        guests, addCabinBus: addCabinBus || listing.category === 'combo', addMotorbike, totalPrice, status: 'Đã tiếp nhận',
      }, requestId, requestBody, allocations))
    })
  }

  function lookup(input: Record<string, unknown>) {
    const code = text(input.code, 35).toUpperCase()
    const phone = normalizePhone(text(input.phone, 25))
    expireOrders()
    const result = db.prepare('SELECT record FROM orders WHERE code = ? AND phone = ?').get(code, phone) as OrderRow | undefined
    if (!result) throw new InputError('Không tìm thấy đơn với mã và số điện thoại đã nhập.', 404)
    return publicOrder(currentOrder(result))
  }

  function submitReview(input: Record<string, unknown>) {
    const author = text(input.author, 80, 2)
    const dest = DESTINATIONS.find((item) => item.id === destination(input.destination))!
    const rating = int(input.rating, 1, 5)
    const review: TravelerReview = {
      id: randomUUID(), author, avatarInitials: author.split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase(),
      avatarBg: '#226e4b', date: new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
      tag: dest.name, rating, ratingLabel: rating >= 4 ? 'Rất tốt' : rating === 3 ? 'Hài lòng' : 'Cần cải thiện',
      destination: dest.id, content: text(input.content, 2000, 15), photos: [],
    }
    db.prepare('INSERT INTO reviews VALUES (?, ?, 0)').run(review.id, JSON.stringify(review))
  }

  function adminAction(input: Record<string, unknown>) {
    return transaction(() => {
      expireOrders()
      const { listings, destinations } = catalog()
      const id = typeof input.id === 'string' ? input.id : ''
      const patch = input.patch ? object(input.patch) : {}
      switch (input.action) {
        case 'order-status': {
          const code = text(input.code, 35)
          const status = statuses.find((item) => item === input.status)
          const row = db.prepare('SELECT record FROM orders WHERE code = ?').get(code) as OrderRow | undefined
          if (!row || !status) throw new InputError('Đơn hoặc trạng thái không hợp lệ.')
          const order = currentOrder(row)
          if (order.status === 'Đã xác nhận' && status !== 'Đã xác nhận' && status !== 'Đã huỷ') {
            throw new InputError('Đơn đã xác nhận chỉ có thể giữ nguyên hoặc chuyển sang đã hủy.', 409)
          }
          if (order.status === 'Đã huỷ' && status !== 'Đã huỷ') throw new InputError('Đơn đã hủy hoặc hết hạn. Hãy tạo yêu cầu mới.', 409)
          db.prepare(`UPDATE orders SET status = ?, record = json_set(record, '$.status', ?),
            expires = CASE WHEN ? IN ('Đã xác nhận', 'Đã huỷ') THEN NULL ELSE expires END WHERE code = ?`)
            .run(status, status, status, code)
          break
        }
        case 'order-delete':
          db.prepare('DELETE FROM orders WHERE code = ?').run(text(input.code, 35))
          break
        case 'order-create': {
          const record = object(input.record)
          const { checkIn, checkOut } = days(record, false)
          insertOrder({
            ...contacts(record), checkIn, checkOut, serviceTitle: text(record.serviceTitle, 150), categoryLabel: 'Đơn thủ công',
            destinationName: text(record.destinationName, 100), packageName: 'Theo thỏa thuận', pickupCity: city(record.pickupCity),
            guests: int(record.guests, 1, 100), addMotorbike: false, addCabinBus: false,
            totalPrice: int(record.totalPrice, 0, 100000000), status: 'Đã xác nhận',
          }, null, null, [])
          break
        }
        case 'listing-update': {
          const listing = listings.find((item) => item.id === id)
          if (!listing) throw new InputError('Dịch vụ đã bị gỡ.', 404)
          if (patch.price !== undefined) {
            const price = int(patch.price, 50000, 100000000)
            const difference = price - listing.price
            listing.packages = listing.packages.map((item) => ({ ...item, price: Math.max(50000, item.price + difference) }))
            listing.price = price
            if (listing.originalPrice !== undefined && listing.originalPrice <= price) delete listing.originalPrice
          }
          if (patch.roomsLeft !== undefined) {
            const capacity = int(patch.roomsLeft, 0, 500)
            const peak = db.prepare(`SELECT COALESCE(MAX(units), 0) AS units FROM (
              SELECT SUM(a.units) AS units FROM allocation a JOIN orders o ON o.code = a.code
              WHERE a.resource = ? AND a.day >= ? AND o.status <> 'Đã huỷ' GROUP BY a.day
            )`).get(`listing:${listing.id}`, todayInVietnam()) as { units: number }
            if (capacity < peak.units) throw new InputError('Sức chứa mới thấp hơn số chỗ đã giữ hoặc xác nhận.', 409)
            listing.roomsLeft = capacity
          }
          if (patch.badge !== undefined) listing.badge = text(patch.badge, 80, 0)
          break
        }
        case 'listing-add': {
          const draft = object(input.listing)
          const category = ['homestay', 'combo', 'motorbike', 'tour', 'food'].find((item) => item === draft.category) as TravelListing['category'] | undefined
          const image = text(draft.image, 100)
          if (!category || !/^\/images\/[\w-]+\.webp$/.test(image)
            || !TRAVEL_LISTINGS.some((item) => item.gallery.includes(image) || item.image === image)) {
            throw new InputError('Danh mục hoặc ảnh không hợp lệ.')
          }
          const price = int(draft.price, 50000, 100000000)
          const description = text(draft.description, 1000, 0)
          listings.unshift({
            id: randomUUID(), title: text(draft.title, 120), destination: destination(draft.destination),
            location: text(draft.location, 150, 0), category, categoryLabel: text(draft.categoryLabel, 50),
            description, fullDescription: description, price,
            unit: category === 'homestay' ? '/đêm' : category === 'motorbike' ? '/ngày' : '/khách',
            rating: 0, reviewCount: 0, roomsLeft: int(draft.roomsLeft, 0, 500), image, gallery: [image],
            amenities: [], packages: [{ id: 'standard', name: 'Gói tiêu chuẩn', detail: description, price }], coordinates: '',
          })
          break
        }
        case 'listing-delete': {
          const index = listings.findIndex((item) => item.id === id)
          if (index !== -1) listings.splice(index, 1)
          break
        }
        case 'weather-update': {
          const dest = destinations.find((item) => item.id === id)
          if (!dest) throw new InputError('Điểm đến không hợp lệ.')
          if (patch.currentTemp !== undefined) dest.currentTemp = int(patch.currentTemp, -40, 60)
          if (patch.cloudIndex !== undefined) dest.cloudIndex = int(patch.cloudIndex, 0, 100)
          if (patch.bestSpotToday !== undefined) dest.bestSpotToday = text(patch.bestSpotToday, 160, 0)
          if (patch.day0CloudChance !== undefined) dest.forecast[0].cloudChance = int(patch.day0CloudChance, 0, 100)
          if (patch.day0Tip !== undefined) dest.forecast[0].tip = text(patch.day0Tip, 500, 0)
          break
        }
        case 'review-publish':
          db.prepare('UPDATE reviews SET published = 1 WHERE id = ?').run(id)
          break
        case 'review-reply':
          db.prepare("UPDATE reviews SET data = json_set(data, '$.hostReply', ?) WHERE id = ?")
            .run(text(input.reply, 1000, 0), id)
          break
        case 'review-delete':
          db.prepare('DELETE FROM reviews WHERE id = ?').run(id)
          break
        default:
          throw new InputError('Thao tác không hợp lệ.')
      }
      db.prepare('UPDATE catalog SET data = ? WHERE id = 1').run(JSON.stringify({ listings, destinations }))
      return adminData()
    })
  }

  return { db, catalog, adminData, book, lookup, occupied, availability, submitReview, adminAction }
}
