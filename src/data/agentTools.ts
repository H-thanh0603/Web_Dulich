import { DESTINATIONS, PICKUP_FARES } from './travelData.ts'
import type { TravelListing } from './travelData.ts'
import { countNights, todayInVietnam } from './booking.ts'
import { matchListings, type Intent } from './intent.ts'

// Công cụ WebMCP cho agent trong trình duyệt. Đầu vào đến từ agent nên phải kiểm tra.
// Không có công cụ gửi đơn: agent chỉ mở phiếu, khách tự nhập liên hệ và bấm gửi.

export interface AgentContext {
  listings: () => TravelListing[]
  availability: (checkIn: string, checkOut: string) => Promise<Record<string, number>>
  /** Trả false khi đang có phiếu đặt mở, để không ghi đè dữ liệu khách đang nhập. */
  openBooking: (listing: TravelListing, patch: { checkIn: string; checkOut: string; guests: number; pickupCity?: string }) => boolean
}

const CATEGORIES = ['combo', 'homestay', 'motorbike', 'tour', 'food']
const date = { type: 'string', format: 'date', description: 'YYYY-MM-DD' }

function stayDates(input: Record<string, unknown>) {
  const { checkIn, checkOut } = input
  if (typeof checkIn !== 'string' || typeof checkOut !== 'string') return null
  const nights = countNights(checkIn, checkOut)
  return checkIn >= todayInVietnam() && nights >= 1 && nights <= 30 ? { checkIn, checkOut } : null
}

const BAD_DATES = { error: 'checkIn/checkOut phải là YYYY-MM-DD, không ở quá khứ, từ 1 đến 30 đêm.' }

export function makeAgentTools(context: AgentContext) {
  const tool = (
    name: string,
    description: string,
    properties: object,
    required: string[],
    readOnlyHint: boolean,
    run: (input: Record<string, unknown>) => unknown,
  ) => ({
    name,
    description,
    inputSchema: { type: 'object', properties, required, additionalProperties: false },
    annotations: { readOnlyHint },
    execute: async (input: Record<string, unknown> = {}) => JSON.stringify(await run(input)),
  })

  return [
    tool(
      'search_services',
      'Tìm homestay, combo, xe máy, tour đang bán trên BảnMây Travel. Giá tính bằng VND. Không gồm vé xe cabin (trang /xe-cabin).',
      {
        destination: { type: 'string', enum: DESTINATIONS.map((item) => item.id) },
        category: { type: 'string', enum: CATEGORIES },
        maxPrice: { type: 'number', description: 'Giá trần, VND' },
      },
      [],
      true,
      ({ destination, category, maxPrice }) => {
        const listings = context.listings()
        if (!listings.length) return { error: 'Danh mục chưa tải xong. Thử lại sau.' }
        const intent = { destination, service: category, maxPrice } as Intent
        const found = destination || category || maxPrice ? matchListings(listings, intent) : listings
        return found.map((item) => ({
          id: item.id, title: item.title, destination: item.destination, category: item.category,
          price: item.price, unit: item.unit, rating: item.rating,
          packages: item.packages.map(({ id, name, price }) => ({ id, name, price })),
        }))
      },
    ),
    tool(
      'check_availability',
      'Số chỗ còn lại của từng dịch vụ (theo id) trong khoảng ngày.',
      { checkIn: date, checkOut: date },
      ['checkIn', 'checkOut'],
      true,
      (input) => {
        const dates = stayDates(input)
        return dates ? context.availability(dates.checkIn, dates.checkOut) : BAD_DATES
      },
    ),
    tool(
      'open_booking_form',
      'Mở phiếu đặt chỗ đã điền sẵn ngày và số khách trên màn hình. KHÔNG gửi đơn: khách tự nhập họ tên, số điện thoại và bấm gửi.',
      {
        listingId: { type: 'string', description: 'id lấy từ search_services' },
        checkIn: date,
        checkOut: date,
        guests: { type: 'integer', minimum: 1, maximum: 10 },
        pickupCity: { type: 'string', enum: PICKUP_FARES.map((fare) => fare.city) },
      },
      ['listingId', 'checkIn', 'checkOut', 'guests'],
      false,
      (input) => {
        const listing = context.listings().find((item) => item.id === input.listingId)
        if (!listing) return { error: 'Không có dịch vụ với listingId này.' }
        const dates = stayDates(input)
        if (!dates) return BAD_DATES
        const guests = input.guests as number
        if (!Number.isInteger(guests) || guests < 1 || guests > 10) return { error: 'guests phải từ 1 đến 10.' }
        const pickupCity = PICKUP_FARES.find((fare) => fare.city === input.pickupCity)?.city
        const opened = context.openBooking(listing, { ...dates, guests, ...(pickupCity && { pickupCity }) })
        return opened
          ? { opened: listing.title, next: 'Khách kiểm tra, nhập liên hệ và tự bấm gửi.' }
          : { error: 'Đang có phiếu đặt mở. Khách cần đóng phiếu đó trước.' }
      },
    ),
  ]
}
