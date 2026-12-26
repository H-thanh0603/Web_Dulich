export const workshops = [
  {
    id: 'wheel', name: 'Xoay bàn', title: 'Chiếc bát đầu tiên', image: 'wheel',
    alt: 'Đôi tay tạo dáng một chiếc bát trên bàn xoay',
    headline: ['Từ đất,', 'thành hình.'],
    intro: 'Thử đặt tay lên bàn xoay, tự làm một món gốm và mang về một chút bình yên của buổi cuối tuần.',
    description: 'Học cách định tâm đất, kéo thành và tạo dáng chiếc bát của riêng bạn.',
    price: 490_000, minutes: 120, firingDays: 21, capacity: 6, time: '14:00',
  },
  {
    id: 'hand', name: 'Nặn tay', title: 'Nặn một món nhỏ', image: 'hand',
    alt: 'Bàn tay nâng chiếc bát đất mộc cạnh những món gốm nặn tay',
    headline: ['Nặn đất,', 'nắn dáng.'],
    intro: 'Từ một nắm đất, nặn chiếc cốc, đĩa nhỏ hay món đồ có dấu tay của riêng bạn.',
    description: 'Tạo hình bằng kỹ thuật nặn véo và cuộn đất, có người hướng dẫn từng bước.',
    price: 390_000, minutes: 105, firingDays: 21, capacity: 8, time: '10:00',
  },
  {
    id: 'paint', name: 'Vẽ men', title: 'Màu trên nền gốm', image: 'paint',
    alt: 'Vẽ một nét men xanh lên đĩa gốm trắng',
    headline: ['Chọn men,', 'vẽ màu.'],
    intro: 'Chọn một phôi gốm và thử những nét màu của bạn. Xưởng sẽ nung để lớp men lên màu.',
    description: 'Chọn phôi cốc hoặc đĩa đã nung sơ, thử men và vẽ họa tiết theo ý mình.',
    price: 350_000, minutes: 90, firingDays: 14, capacity: 10, time: '16:30',
  },
] as const

export type Workshop = typeof workshops[number]
export type Technique = Workshop['id']

export const glazes = [
  { id: 'ivory', name: 'Men Cát', finish: 'Mờ · Lấm tấm', description: 'Nền kem mờ với những đốm sẫm li ti. Hợp với bát và cốc có dáng đơn giản.', workshop: 'wheel' },
  { id: 'moss', name: 'Men Rêu', finish: 'Bóng · Xanh trầm', description: 'Xanh đậm ở đáy, nhạt dần trên những gờ đất nhô lên. Bề mặt bóng nhẹ sau khi nung.', workshop: 'paint' },
  { id: 'rust', name: 'Men Đất Son', finish: 'Bóng · Nâu đỏ', description: 'Nâu đỏ với các đốm hổ phách. Màu nổi rõ ở những nơi lớp men đọng dày hơn.', workshop: 'hand' },
] as const

export const articles = [
  {
    id: 'first', title: 'Buổi đầu ở bàn xoay', category: 'Lần đầu làm gốm', image: 'wheel',
    intro: 'Ba điều giúp bạn bắt đầu thoải mái hơn khi ngồi trước bàn xoay.',
    paragraphs: [
      'Mặc đồ thoải mái, cột tóc gọn và chọn một món có dáng thấp như bát nhỏ. Xưởng chuẩn bị sẵn đất, tạp dề và dụng cụ.',
      'Khi bàn xoay chạy, tựa khuỷu tay và dùng tay còn lại để đỡ cổ tay. Giữ tay ẩm vừa đủ để tay lướt trên đất, rồi tăng lực từ từ khi chỉnh khối đất vào tâm.',
      'Ở buổi đầu, bạn sẽ có thời gian thử lại trước khi giữ một món để nung. Một chiếc bát hơi lệch có thể vẫn là món bạn thích dùng mỗi sáng.',
    ],
  },
  {
    id: 'kiln', title: 'Từ bàn gỗ vào lò nung', category: 'Sau buổi học', image: 'studio',
    intro: 'Chiếc bát của bạn trải qua những bước nào trước khi được mang về?',
    paragraphs: [
      'Gốm mới tạo hình cần khô từ từ. Sau khi khô, xưởng nung sơ để món gốm cứng lại và dễ phủ men hơn.',
      'Sau khi tráng men, món gốm được nung lần nữa. Màu cuối cùng hiện rõ khi lò nguội và có thể thay đổi đôi chút theo độ dày lớp men.',
      'Các buổi tạo hình dự kiến trả gốm sau ba tuần. Lớp vẽ men dùng phôi đã nung sơ nên dự kiến nhận thành phẩm sau hai tuần.',
    ],
  },
] as const

export type Article = typeof articles[number]
export type Slot = { id: string; date: string; workshop: Workshop }
export type Booking = { code: string; slotId: string; guests: number }

const timeZone = 'Asia/Ho_Chi_Minh'
const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
const fullDate = new Intl.DateTimeFormat('vi-VN', { timeZone, weekday: 'long', day: 'numeric', month: 'numeric' })
const shortDate = new Intl.DateTimeFormat('vi-VN', { timeZone, weekday: 'short', day: 'numeric', month: 'numeric' })
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })

export const formatPrice = (price: number) => money.format(price)
export const formatDate = (date: string) => fullDate.format(Date.parse(`${date}T12:00:00+07:00`))
export const formatFilterDate = (date: string) => shortDate.format(Date.parse(`${date}T12:00:00+07:00`))
export const imageUrl = (name: string) => `/images/dat-va-lua-${name}.webp`
const catalogDays = 21

export function addDays(date: string, days: number) {
  const day = new Date(`${date}T00:00:00+07:00`)
  day.setUTCDate(day.getUTCDate() + days)
  return dateKey.format(day)
}

export function upcomingSlots(now = new Date()) {
  const today = dateKey.format(now)
  const slots: Slot[] = []
  for (let offset = 0; offset < catalogDays; offset += 1) {
    const date = addDays(today, offset)
    const day = new Date(`${date}T12:00:00+07:00`).getUTCDay()
    const scheduled = day === 0 || day === 6 ? workshops : day === 5 ? [workshops[1], workshops[0]] : day === 3 ? [workshops[2]] : []
    for (const workshop of scheduled) {
      if (Date.parse(`${date}T${workshop.time}:00+07:00`) > now.getTime()) {
        slots.push({ id: `${workshop.id}-${date}`, date, workshop })
      }
    }
  }
  return slots
}

export function remaining(slot: Slot, bookings: Booking[]) {
  return Math.max(0, slot.workshop.capacity - bookings.reduce((count, booking) => (
    booking.slotId === slot.id ? count + booking.guests : count
  ), 0))
}

const storageKey = 'dat-va-lua-bookings-v1'

export function readBookings(): Booking[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(data)) {
      return data.filter((entry): entry is Booking => (
        entry && typeof entry.slotId === 'string' && typeof entry.code === 'string' &&
        Number.isInteger(entry.guests) && entry.guests > 0 && entry.guests <= 8
      ))
    }
  } catch {
    // Browsing and filtering still work when the browser blocks storage.
  }
  return []
}

function saveBooking(slot: Slot, guests: number) {
  const bookings = readBookings()
  if (Date.parse(`${slot.date}T${slot.workshop.time}:00+07:00`) <= Date.now() || remaining(slot, bookings) < guests) {
    return { bookings, error: 'Suất này không còn đủ chỗ. Hãy chọn giờ khác.' }
  }
  const booking = { code: `DL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, slotId: slot.id, guests }
  const updated = [...bookings, booking]
  localStorage.setItem(storageKey, JSON.stringify(updated))
  return { bookings: updated, code: booking.code }
}

export function bookDemo(slot: Slot, guests: number) {
  if (navigator.locks) {
    return navigator.locks.request(storageKey, () => saveBooking(slot, guests))
  }
  return Promise.resolve(saveBooking(slot, guests))
}
