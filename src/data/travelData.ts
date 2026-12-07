export type DestinationId = 'taxua' | 'yty' | 'mucangchai' | 'hagiang'

export type ServiceCategory = 'combo' | 'cabin' | 'homestay' | 'motorbike' | 'tour' | 'food'

export interface WeatherDay {
  dayLabel: string
  dateLabel: string
  tempMin: number
  tempMax: number
  cloudChance: number // 0 - 100%
  humidity: number
  windKmh: number
  condition: string
  sunrise: string
  sunset: string
  tip: string
}

export interface DestinationInfo {
  id: DestinationId
  name: string
  province: string
  eyebrow: string
  coords: string
  altitudeM: number
  heroTitleLine1: string
  heroTitleLine2: string
  heroSubtitle: string
  seasonBadge: string
  highlights: string[]
  heroImage: string
  currentTemp: number
  currentCondition: string
  cloudIndex: number
  bestSpotToday: string
  forecast: WeatherDay[]
  outboundStops: RouteStop[]
  returnStops: RouteStop[]
  travelHours: string
  hubAddress: string
}

export interface RouteStop {
  time: string
  title: string
  detail: string
  note: string
}

export interface PickupFare {
  city: string
  roundTripK: number // in thousands VND
  comboBaseK: number // combo 2N1D per person in thousands VND
  pickupPoint: string
  departTime: string
  highlight?: boolean
}

export interface TravelListing {
  id: string
  title: string
  destination: DestinationId
  location: string
  category: Exclude<ServiceCategory, 'cabin'>
  categoryLabel: string
  featured?: boolean
  badge?: string
  description: string
  fullDescription: string
  price: number
  originalPrice?: number
  unit: string
  rating: number
  reviewCount: number
  roomsLeft: number
  image: string
  gallery: string[]
  amenities: string[]
  packages: {
    id: string
    name: string
    detail: string
    price: number
  }[]
  coordinates: string
}

export interface CheckinSpot {
  id: string
  name: string
  destination: DestinationId
  altitude: string
  bestTime: string
  distanceFromCenter: string
  difficulty: 'Dễ đi' | 'Vừa phải' | 'Đèo dốc'
  cloudScore: number
  x: number // SVG percentage 0-100
  y: number // SVG percentage 0-100
  image: string
  summary: string
  tips: string
}

export interface TravelerReview {
  id: string
  author: string
  avatarInitials: string
  avatarBg: string
  date: string
  tag: string
  rating: number
  ratingLabel: string
  destination: DestinationId
  content: string
  photos: string[]
  hostReply?: string
}

export interface JournalArticle {
  id: string
  title: string
  excerpt: string
  readTime: string
  date: string
  category: string
  image: string
  sections: {
    heading: string
    body: string
  }[]
}

export interface BookingRecord {
  code: string
  createdAt: string
  serviceTitle: string
  categoryLabel: string
  destinationName: string
  packageName: string
  pickupCity: string
  checkIn: string
  checkOut: string
  guests: number
  addMotorbike: boolean
  addCabinBus: boolean
  customerName: string
  phone: string
  note: string
  totalPrice: number
  status: 'Đã tiếp nhận' | 'Đang giữ chỗ' | 'Đã xác nhận' | 'Đã huỷ'
}

export const DESTINATIONS: DestinationInfo[] = [
  {
    id: 'taxua',
    name: 'Tà Xùa',
    province: 'Sơn La',
    eyebrow: 'ĐẶT XE CABIN, HOMESTAY TÀ XÙA · SƠN LA',
    coords: '21°16′B · 104°26′Đ · 2.865 M',
    altitudeM: 2865,
    heroTitleLine1: 'Lên Tà Xùa săn mây,',
    heroTitleLine2: 'mọi thứ có ở đây.',
    heroSubtitle:
      'Xe cabin đêm, homestay view biển mây, thuê xe máy và lịch trình săn mây chuẩn giờ vàng. Chọn ngày là thấy giá và chỗ trống thực tế.',
    seasonBadge: 'MÙA MÂY T10 – T4',
    highlights: ['Xe cabin đêm từ Hà Nội', 'Homestay kính săn mây tại phòng', 'Combo trọn gói tiết kiệm'],
    heroImage: '/images/hero-taxua.webp',
    currentTemp: 14,
    currentCondition: 'Nhiều mây thung lũng',
    cloudIndex: 92,
    bestSpotToday: 'Đỉnh Gió & Sống Lưng Khủng Long (05:45 – 07:30)',
    travelHours: 'khoảng 7,5 tiếng',
    hubAddress: '68 Mạc Thái Tông, Cầu Giấy',
    outboundStops: [
      { time: '21:00', title: 'Hà Nội', detail: '68 Mạc Thái Tông', note: 'Lên xe cabin đôi/đơn có rèm riêng, nước suối & chăn ấm' },
      { time: '01:30', title: 'Phú Thọ', detail: 'Trạm nghỉ Thanh Sơn', note: 'Nghỉ chân 20 phút, kiểm tra hành lý trước khi lên đèo' },
      { time: '04:00', title: 'Bắc Yên', detail: 'Đổi xe trung chuyển 16 chỗ', note: 'Trung chuyển chuyên dụng leo dốc 15km lên trung tâm Tà Xùa' },
      { time: '05:15', title: 'Thiên đường mây Tà Xùa', detail: 'Trả tận cửa Homestay', note: 'Đúng khung giờ săn bình minh & biển mây sớm nhất trong ngày' },
    ],
    returnStops: [
      { time: '13:30', title: 'Trung tâm Tà Xùa', detail: 'Đón tại homestay', note: 'Xe trung chuyển gom khách từ khu Đỉnh Gió, Mống Vàng, Trung tâm' },
      { time: '14:30', title: 'Thị trấn Bắc Yên', detail: 'Lên xe cabin lớn', note: 'Sắp xếp hành lý, nghỉ ngơi cabin điều hòa mát lạnh' },
      { time: '17:45', title: 'Thu Cúc · Phú Thọ', detail: 'Dừng ăn nhẹ 25 phút', note: 'Nghỉ giải lao, mua đặc sản thịt chua & chè xanh' },
      { time: '21:00', title: 'Hà Nội', detail: 'Trả khách Cầu Giấy / Mỹ Đình', note: 'Kết thúc hành trình an toàn, đúng giờ' },
    ],
    forecast: [
      { dayLabel: 'Hôm nay', dateLabel: '07/12', tempMin: 11, tempMax: 18, cloudChance: 92, humidity: 88, windKmh: 9, condition: 'Biển mây dày sáng sớm', sunrise: '06:18', sunset: '17:22', tip: 'Sáng mai mây tràn thung lũng Háng Đồng rất dày, nên dậy lúc 5h30.' },
      { dayLabel: 'T3', dateLabel: '08/12', tempMin: 10, tempMax: 17, cloudChance: 95, humidity: 91, windKmh: 7, condition: 'Lý tưởng săn mây', sunrise: '06:19', sunset: '17:22', tip: 'Gió nhẹ dưới 10km/h, biển mây giữ lâu tới tận 9h30.' },
      { dayLabel: 'T4', dateLabel: '09/12', tempMin: 12, tempMax: 20, cloudChance: 84, humidity: 82, windKmh: 12, condition: 'Nắng vàng hoàng hôn đẹp', sunrise: '06:19', sunset: '17:22', tip: 'Hoàng hôn tại Đỉnh Gió & Thảo Nguyên cực trong và rực rỡ.' },
      { dayLabel: 'T5', dateLabel: '10/12', tempMin: 11, tempMax: 19, cloudChance: 78, humidity: 79, windKmh: 14, condition: 'Mây luồn từng đợt', sunrise: '06:20', sunset: '17:22', tip: 'Chạy tuyến Cây Cô Đơn – Mỏm Cá Heo đẹp nhất buổi chiều.' },
      { dayLabel: 'T6', dateLabel: '11/12', tempMin: 9, tempMax: 16, cloudChance: 89, humidity: 87, windKmh: 8, condition: 'Sương dày & biển mây', sunrise: '06:20', sunset: '17:23', tip: 'Trời se lạnh về đêm, chuẩn bị áo giữ nhiệt & găng tay chạy xe.' },
      { dayLabel: 'T7', dateLabel: '12/12', tempMin: 10, tempMax: 18, cloudChance: 96, humidity: 92, windKmh: 6, condition: 'Biển mây cực phẩm', sunrise: '06:21', sunset: '17:23', tip: 'Cuối tuần xác suất mây cao nhất tuần, nên đặt phòng sớm.' },
      { dayLabel: 'CN', dateLabel: '13/12', tempMin: 11, tempMax: 19, cloudChance: 85, humidity: 84, windKmh: 11, condition: 'Nắng nhẹ, trời xanh', sunrise: '06:21', sunset: '17:23', tip: 'Phù hợp uống trà Shan Tuyết cổ thụ và ngắm toàn cảnh dãy núi.' },
    ],
  },
  {
    id: 'yty',
    name: 'Y Tý',
    province: 'Lào Cai',
    eyebrow: 'KHÁM PHÁ BẢN TRÌNH TƯỜNG Y TÝ · LÀO CAI',
    coords: '22°38′B · 103°37′Đ · 2.000 M',
    altitudeM: 2000,
    heroTitleLine1: 'Về Y Tý chạm sương,',
    heroTitleLine2: 'nghe mây qua hiên nhà.',
    heroSubtitle:
      'Bản làng nhà trình tường người Hà Nhì, rừng nguyên sinh Dền Sáng và thung lũng mây Ngải Thầu Thượng quanh năm bảng lảng.',
    seasonBadge: 'SĂN MÂY & RỪNG GIÀ',
    highlights: ['Cabin đêm Hà Nội – Lào Cai', 'Homestay trình tường bản địa', 'Cung đường Ngải Thầu – Lảo Thẩn'],
    heroImage: '/images/hero-yty.webp',
    currentTemp: 12,
    currentCondition: 'Sương mù nhẹ, mây kín',
    cloudIndex: 88,
    bestSpotToday: 'Ngải Thầu Thượng (06:00 – 08:15)',
    travelHours: 'khoảng 8,5 tiếng',
    hubAddress: '112 Trần Vỹ, Mai Dịch',
    outboundStops: [
      { time: '21:30', title: 'Hà Nội', detail: '112 Trần Vỹ / Mỹ Đình', note: 'Xe cabin giường nằm cao tốc Nội Bài – Lào Cai' },
      { time: '02:45', title: 'TP. Lào Cai', detail: 'Trạm trung chuyển Bát Xát', note: 'Đổi xe 16 chỗ hoặc nhận xe máy ngay tại điểm dừng' },
      { time: '04:30', title: 'Rừng Dền Sáng', detail: 'Đoạn xuyên rừng nguyên sinh', note: 'Con đường rêu phong mù sương đặc trưng nhất Tây Bắc' },
      { time: '06:00', title: 'Y Tý · Ngải Thầu', detail: 'Trung tâm xã Y Tý', note: 'Đón bình minh giữa bản nhà trình tường đất nện' },
    ],
    returnStops: [
      { time: '12:30', title: 'Trung tâm Y Tý', detail: 'Đón tận homestay', note: 'Di chuyển theo cung Mường Hum – Bản Xèo ngắm suối' },
      { time: '15:30', title: 'TP. Lào Cai', detail: 'Lên xe cabin về Hà Nội', note: 'Nghỉ ngơi, ăn nhẹ trước khi lên cao tốc' },
      { time: '18:30', title: 'Trạm nghỉ KM117', detail: 'Dừng nghỉ 20 phút', note: 'Vệ sinh, cafe nóng giữa hành trình' },
      { time: '21:15', title: 'Hà Nội', detail: 'Trả khách Nội Bài / Mỹ Đình', note: 'Về thẳng nội thành thuận tiện' },
    ],
    forecast: [
      { dayLabel: 'Hôm nay', dateLabel: '07/12', tempMin: 9, tempMax: 15, cloudChance: 88, humidity: 90, windKmh: 10, condition: 'Mây tràn thung lũng', sunrise: '06:24', sunset: '17:20', tip: 'Ngải Thầu Thượng sáng sớm mây sát mặt đường, cảnh cực kỳ ma mị.' },
      { dayLabel: 'T3', dateLabel: '08/12', tempMin: 8, tempMax: 14, cloudChance: 91, humidity: 93, windKmh: 8, condition: 'Sương dày sáng sớm', sunrise: '06:24', sunset: '17:20', tip: 'Nên mặc áo chống thấm nhẹ khi xuyên rừng Dền Sáng.' },
      { dayLabel: 'T4', dateLabel: '09/12', tempMin: 10, tempMax: 16, cloudChance: 80, humidity: 83, windKmh: 12, condition: 'Trời hửng nắng trưa', sunrise: '06:25', sunset: '17:20', tip: 'Đẹp để ghé bản Lao Chải chụp nhà trình tường và trẻ em bản địa.' },
      { dayLabel: 'T5', dateLabel: '10/12', tempMin: 9, tempMax: 16, cloudChance: 85, humidity: 86, windKmh: 9, condition: 'Biển mây Lảo Thẩn', sunrise: '06:25', sunset: '17:21', tip: 'Thời tiết vàng cho trekking Lảo Thẩn 2N1Đ.' },
      { dayLabel: 'T6', dateLabel: '11/12', tempMin: 8, tempMax: 15, cloudChance: 87, humidity: 89, windKmh: 7, condition: 'Mây bồng bềnh', sunrise: '06:26', sunset: '17:21', tip: 'Chợ phiên Y Tý sáng thứ 7 rất đáng chờ đón.' },
      { dayLabel: 'T7', dateLabel: '12/12', tempMin: 9, tempMax: 17, cloudChance: 94, humidity: 90, windKmh: 6, condition: 'Chợ phiên & mây đẹp', sunrise: '06:26', sunset: '17:21', tip: 'Sáng săn mây Ngải Thầu, 8h30 quay lại ăn phở chợ phiên Y Tý.' },
      { dayLabel: 'CN', dateLabel: '13/12', tempMin: 10, tempMax: 17, cloudChance: 76, humidity: 81, windKmh: 11, condition: 'Nắng trong lành', sunrise: '06:27', sunset: '17:21', tip: 'Đường về qua cầu Thiên Sinh & thung lũng Thể Pả rất thoáng.' },
    ],
  },
  {
    id: 'mucangchai',
    name: 'Mù Cang Chải',
    province: 'Yên Bái',
    eyebrow: 'RUỘNG BẬC THANG & ĐÈO KHAU PHẠ · YÊN BÁI',
    coords: '21°51′B · 104°05′Đ · 1.400 M',
    altitudeM: 1400,
    heroTitleLine1: 'Mù Cang Chải mùa đẹp,',
    heroTitleLine2: 'ruộng tầng ôm nắng sớm.',
    heroSubtitle:
      'Bay dù lượn trên đèo Khau Phạ, nghỉ bungalow gỗ nhìn ra thung lũng Lìm Mông và thưởng thức cốm Tú Lệ nóng hổi.',
    seasonBadge: 'NƯỚC ĐỔ · LÚA CHÍN · TỚ DÀY',
    highlights: ['Xe cabin cao tốc đi thẳng', 'Bungalow nhìn trọn ruộng bậc thang', 'Tour xe ôm bản địa đồi Mâm Xôi'],
    heroImage: '/images/hero-mucangchai.webp',
    currentTemp: 17,
    currentCondition: 'Nắng ấm, mây đỉnh đèo',
    cloudIndex: 76,
    bestSpotToday: 'Đèo Khau Phạ & Thung lũng Lìm Mông (06:15 – 08:30)',
    travelHours: 'khoảng 6,5 tiếng',
    hubAddress: '68 Mạc Thái Tông, Cầu Giấy',
    outboundStops: [
      { time: '22:00', title: 'Hà Nội', detail: '68 Mạc Thái Tông', note: 'Xe cabin giường nằm êm ái, cổng sạc USB-C từng khoang' },
      { time: '01:15', title: 'Nghĩa Lộ', detail: 'Cánh đồng Mường Lò', note: 'Dừng chân 15 phút, khí hậu bắt đầu dịu mát' },
      { time: '03:30', title: 'Tú Lệ · Khau Phạ', detail: 'Vượt một trong tứ đại đỉnh đèo', note: 'Sương mù phủ nhẹ sườn đèo, điểm ngắm bình minh đỉnh cao' },
      { time: '04:45', title: 'Mù Cang Chải', detail: 'La Pán Tẩn / Trung tâm', note: 'Nhận phòng sớm hoặc gửi đồ đi săn nắng Đồi Mâm Xôi' },
    ],
    returnStops: [
      { time: '14:00', title: 'Mù Cang Chải', detail: 'Đón tại homestay', note: 'Dừng mua cốm Tú Lệ & táo mèo khô ven đường' },
      { time: '15:45', title: 'Đèo Khau Phạ', detail: 'Check-in điểm bay dù lượn', note: 'Dừng 10 phút ngắm thung lũng Lìm Mông buổi chiều' },
      { time: '18:00', title: 'Nghĩa Lộ', detail: 'Nghỉ ăn tối nhẹ', note: 'Thưởng thức xôi ngũ sắc & cá nướng Pa Pỉnh Tộp' },
      { time: '21:30', title: 'Hà Nội', detail: 'Trả khách Mỹ Đình / Cầu Giấy', note: 'Kết thúc chuyến đi đúng lịch' },
    ],
    forecast: [
      { dayLabel: 'Hôm nay', dateLabel: '07/12', tempMin: 13, tempMax: 22, cloudChance: 76, humidity: 78, windKmh: 10, condition: 'Nắng đẹp, sương đỉnh đèo', sunrise: '06:19', sunset: '17:24', tip: 'Hoa Tớ Dày bắt đầu nở rộ ở La Pán Tẩn và Mồ Dề.' },
      { dayLabel: 'T3', dateLabel: '08/12', tempMin: 12, tempMax: 21, cloudChance: 82, humidity: 81, windKmh: 8, condition: 'Mây phủ thung lũng Lìm Mông', sunrise: '06:20', sunset: '17:24', tip: 'Gió ổn định — lý tưởng để trải nghiệm bay dù lượn Khau Phạ.' },
      { dayLabel: 'T4', dateLabel: '09/12', tempMin: 14, tempMax: 23, cloudChance: 70, humidity: 75, windKmh: 11, condition: 'Trời xanh mây trắng', sunrise: '06:20', sunset: '17:24', tip: 'Ánh nắng xiên chiều 15h30 tại Đồi Móng Ngựa cực kỳ điện ảnh.' },
      { dayLabel: 'T5', dateLabel: '10/12', tempMin: 13, tempMax: 22, cloudChance: 74, humidity: 77, windKmh: 9, condition: 'Dịu mát cả ngày', sunrise: '06:21', sunset: '17:24', tip: 'Rừng trúc Mồ Dề yên tĩnh, nên đi buổi sáng cho ánh sáng xuyên lá.' },
      { dayLabel: 'T6', dateLabel: '11/12', tempMin: 12, tempMax: 20, cloudChance: 80, humidity: 83, windKmh: 8, condition: 'Sương sớm bảng lảng', sunrise: '06:21', sunset: '17:25', tip: 'Buổi tối đốt lửa trại & ăn lẩu gà đen cực hợp không khí.' },
      { dayLabel: 'T7', dateLabel: '12/12', tempMin: 12, tempMax: 21, cloudChance: 85, humidity: 85, windKmh: 7, condition: 'Nắng vàng trong trẻo', sunrise: '06:22', sunset: '17:25', tip: 'Tắm khoáng nóng tại Tú Lệ trên đường lên giúp thư giãn tuyệt đối.' },
      { dayLabel: 'CN', dateLabel: '13/12', tempMin: 14, tempMax: 23, cloudChance: 72, humidity: 76, windKmh: 10, condition: 'Quang đãng, tầm nhìn xa', sunrise: '06:22', sunset: '17:25', tip: 'Tầm nhìn xa trên 15km từ đỉnh đèo Khau Phạ.' },
    ],
  },
  {
    id: 'hagiang',
    name: 'Hà Giang',
    province: 'Cao Nguyên Đá',
    eyebrow: 'MÃ PÍ LÈNG · ĐỒNG VĂN · SÔNG NHO QUẾ',
    coords: '23°16′B · 105°21′Đ · 1.500 M',
    altitudeM: 1500,
    heroTitleLine1: 'Chạy vòng cung Hà Giang,',
    heroTitleLine2: 'đá nở hoa giữa mây trời.',
    heroSubtitle:
      'Xe cabin đêm lên TP. Hà Giang, giao xe máy chuẩn địa hình tận nơi, lưu trú homestay phố cổ Đồng Văn & bản Lô Lô Chải.',
    seasonBadge: 'HA GIANG LOOP 3N2Đ',
    highlights: ['Cabin đêm Hà Nội – Hà Giang', 'Xe máy PG1 / XR150 giao 04:00', 'Easy Rider tài xế bản địa'],
    heroImage: '/images/hero-hagiang.webp',
    currentTemp: 15,
    currentCondition: 'Trời khô ráo, mây đỉnh Mã Pí Lèng',
    cloudIndex: 81,
    bestSpotToday: 'Đèo Mã Pí Lèng & Hẻm Tu Sản (07:00 – 09:30)',
    travelHours: 'khoảng 6,5 tiếng',
    hubAddress: '168 Trần Quang Khải / Mỹ Đình',
    outboundStops: [
      { time: '21:00', title: 'Hà Nội', detail: 'Phố Cổ & Mỹ Đình', note: 'Xe cabin cung điện 22 phòng riêng biệt, wifi suốt tuyến' },
      { time: '00:15', title: 'Tuyên Quang', detail: 'Trạm nghỉ Hàm Yên', note: 'Dừng chân nghỉ 15 phút giữa chặng' },
      { time: '03:30', title: 'TP. Hà Giang', detail: 'BảnMây Hub Km0', note: 'Tắm rửa, ngủ bù miễn phí tại phòng chờ trước khi nhận xe máy' },
      { time: '07:30', title: 'Cổng Trời Quản Bạ', detail: 'Khởi hành Loop Đồng Văn', note: 'Ăn sáng bánh cuốn nóng, bắt đầu cung đường Hạnh Phúc' },
    ],
    returnStops: [
      { time: '16:00', title: 'TP. Hà Giang', detail: 'Trả xe & tắm nghỉ', note: 'Hoàn trả xe máy, gửi quà đặc sản chè & mật ong bạc hà' },
      { time: '20:30', title: 'BảnMây Hub Km0', detail: 'Lên xe cabin đêm về Hà Nội', note: 'Ngủ sâu trên xe giường nằm êm ái' },
      { time: '00:10', title: 'Vĩnh Phúc', detail: 'Trạm nghỉ cao tốc', note: 'Kiểm tra an toàn, chạy thẳng về nội thành' },
      { time: '03:30', title: 'Hà Nội', detail: 'Mỹ Đình / Hoàn Kiếm', note: 'Trả khách tận điểm đón, ngủ lại trên xe đến 05:30 miễn phí' },
    ],
    forecast: [
      { dayLabel: 'Hôm nay', dateLabel: '07/12', tempMin: 12, tempMax: 19, cloudChance: 81, humidity: 76, windKmh: 11, condition: 'Đường khô ráo, mây đỉnh đèo', sunrise: '06:16', sunset: '17:17', tip: 'Sông Nho Quế nước xanh ngọc rất trong, đi thuyền lúc 10h là đẹp nhất.' },
      { dayLabel: 'T3', dateLabel: '08/12', tempMin: 11, tempMax: 18, cloudChance: 84, humidity: 80, windKmh: 9, condition: 'Mây giăng dốc Thẩm Mã', sunrise: '06:17', sunset: '17:17', tip: 'Chụp ảnh sớm tại dốc Thẩm Mã trước 8h để tránh đông.' },
      { dayLabel: 'T4', dateLabel: '09/12', tempMin: 12, tempMax: 20, cloudChance: 73, humidity: 74, windKmh: 12, condition: 'Nắng hanh cao nguyên', sunrise: '06:17', sunset: '17:17', tip: 'Cột cờ Lũng Cú và bản Lô Lô Chải chiều nắng cực ấm.' },
      { dayLabel: 'T5', dateLabel: '10/12', tempMin: 11, tempMax: 19, cloudChance: 79, humidity: 77, windKmh: 10, condition: 'Se lạnh về đêm', sunrise: '06:18', sunset: '17:18', tip: 'Tối dạo Phố Cổ Đồng Văn uống trà gừng và ăn thắng dền.' },
      { dayLabel: 'T6', dateLabel: '11/12', tempMin: 10, tempMax: 18, cloudChance: 86, humidity: 82, windKmh: 8, condition: 'Mây luồn hẻm Tu Sản', sunrise: '06:18', sunset: '17:18', tip: 'Đèo Mã Pí Lèng buổi sớm có mây trắng tràn qua vách đá.' },
      { dayLabel: 'T7', dateLabel: '12/12', tempMin: 11, tempMax: 20, cloudChance: 82, humidity: 79, windKmh: 9, condition: 'Lý tưởng chạy Loop', sunrise: '06:19', sunset: '17:18', tip: 'Tầm nhìn thoáng, đường đèo khô ráo an toàn cho xe máy.' },
      { dayLabel: 'CN', dateLabel: '13/12', tempMin: 12, tempMax: 21, cloudChance: 75, humidity: 75, windKmh: 11, condition: 'Nắng nhẹ, trời trong', sunrise: '06:19', sunset: '17:18', tip: 'Ghé chợ phiên Đồng Văn sáng chủ nhật trải nghiệm văn hóa vùng cao.' },
    ],
  },
]

export const PICKUP_FARES: PickupFare[] = [
  { city: 'Hà Nội', roundTripK: 500, comboBaseK: 641, pickupPoint: '68 Mạc Thái Tông & Phố Cổ', departTime: '21:00', highlight: true },
  { city: 'Hải Phòng', roundTripK: 950, comboBaseK: 1090, pickupPoint: 'Bến xe Vĩnh Niệm / Cầu Rào', departTime: '19:30' },
  { city: 'Thái Nguyên', roundTripK: 700, comboBaseK: 840, pickupPoint: 'Nút giao Tân Lập', departTime: '20:15' },
  { city: 'Bắc Ninh', roundTripK: 700, comboBaseK: 840, pickupPoint: 'Ngã 6 TP. Bắc Ninh', departTime: '20:00' },
  { city: 'Bắc Giang', roundTripK: 800, comboBaseK: 940, pickupPoint: 'BigC Bắc Giang', departTime: '19:45' },
  { city: 'Quảng Ninh', roundTripK: 950, comboBaseK: 1090, pickupPoint: 'Bãi Cháy / Uông Bí', departTime: '18:45' },
  { city: 'Thái Bình', roundTripK: 900, comboBaseK: 1040, pickupPoint: 'Cầu Phúc Khánh', departTime: '19:00' },
  { city: 'Hưng Yên', roundTripK: 700, comboBaseK: 840, pickupPoint: 'Phố Nối / Ecopark', departTime: '20:15' },
  { city: 'Hải Dương', roundTripK: 800, comboBaseK: 940, pickupPoint: 'Ngã tư Gia Lộc', departTime: '19:45' },
  { city: 'Ninh Bình', roundTripK: 850, comboBaseK: 990, pickupPoint: 'Quảng trường Đinh Tiên Hoàng', departTime: '19:15' },
  { city: 'Vĩnh Phúc', roundTripK: 700, comboBaseK: 840, pickupPoint: 'Ngã tư Nội Bài / Phúc Yên', departTime: '21:45' },
  { city: 'Nam Định', roundTripK: 900, comboBaseK: 1040, pickupPoint: 'BigC Nam Định', departTime: '19:00' },
]

export const TRAVEL_LISTINGS: TravelListing[] = [
  {
    id: 'mayer-cloud-villa',
    title: 'Mây Trắng Panorama Bungalow',
    destination: 'taxua',
    location: 'Đỉnh Gió · Tà Xùa',
    category: 'homestay',
    categoryLabel: 'Homestay',
    featured: true,
    badge: 'Nổi bật',
    description: 'Bungalow gỗ kính tràn viền 180° nhìn thẳng thung lũng mây Háng Đồng, trang bị đệm sưởi & bồn tắm gỗ.',
    fullDescription:
      'Nằm ngay triền Đỉnh Gió đón nắng bình minh đầu tiên của Tà Xùa. Mỗi căn bungalow tách biệt có cửa kính 2 lớp chống đọng sương, ban công gỗ ngắm mây tại giường, đệm sưởi nhiệt, máy sấy và trà Shan Tuyết miễn phí.',
    price: 650000,
    originalPrice: 750000,
    unit: '/đêm',
    rating: 4.9,
    reviewCount: 128,
    roomsLeft: 2,
    image: '/images/stay-cloud-villa.webp',
    gallery: ['/images/stay-cloud-villa.webp', '/images/stay-panorama-deck.webp', '/images/exp-cafe-clouds.webp'],
    amenities: ['View biển mây trực diện', 'Đệm sưởi điện', 'Nước nóng 24/7', 'Wifi tốc độ cao', 'Ăn sáng miễn phí', 'Bãi đỗ xe máy'],
    packages: [
      { id: 'std', name: 'Phòng kính đôi view mây (2 khách)', detail: 'Giường 1m8, ban công gỗ, ăn sáng phở/mì trứng', price: 650000 },
      { id: 'tub', name: 'Bungalow bồn tắm lộ thiên (2 khách)', detail: 'Kính toàn cảnh 180°, bồn tắm gỗ Pơ Mu, trà chiều', price: 980000 },
      { id: 'fam', name: 'Căn gác mái Gia Đình (4 khách)', detail: '2 giường 1m6, sân hiên nướng BBQ riêng', price: 1350000 },
    ],
    coordinates: '21.2674° N, 104.4412° E',
  },
  {
    id: 'lang-thong-eco-village',
    title: 'Làng Thông Eco Village',
    destination: 'taxua',
    location: 'Mống Vàng · Tà Xùa',
    category: 'homestay',
    categoryLabel: 'Homestay',
    featured: true,
    badge: 'Nổi bật',
    description: 'Quần thể 12 căn nhà gỗ mái dốc xếp tầng bên sườn đồi xanh mướt, có bếp lửa & khu cafe săn hoàng hôn.',
    fullDescription:
      'Thiết kế giật cấp theo địa hình tự nhiên nên 100% căn nhà đều có tầm nhìn thoáng xuống thung lũng. Buổi tối có đốt lửa trại ấm cúng, phục vụ lẩu gà đen H’Mông và thịt lợn bản nướng than hoa.',
    price: 520000,
    originalPrice: 600000,
    unit: '/đêm',
    rating: 4.8,
    reviewCount: 94,
    roomsLeft: 4,
    image: '/images/stay-pine-village.webp',
    gallery: ['/images/stay-pine-village.webp', '/images/stay-timber-loft.webp', '/images/exp-highland-dinner.webp'],
    amenities: ['Sân vườn thoáng rộng', 'Khu đốt lửa trại', 'Nhà hàng bản địa', 'Đệm sưởi ấm', 'Hỗ trợ thuê xe tại chỗ'],
    packages: [
      { id: 'aframe', name: 'Nhà gỗ A-Frame (2 khách)', detail: 'Giường đôi ấm áp, cửa sổ nhìn đồi thông', price: 520000 },
      { id: 'deck', name: 'Căn gỗ Hiên Mây (2–3 khách)', detail: 'Ban công rộng có bàn trà ngắm hoàng hôn', price: 720000 },
    ],
    coordinates: '21.2618° N, 104.4320° E',
  },
  {
    id: 'combo-san-may-2n1d',
    title: 'Combo Săn Mây Trọn Gói 2N1Đ',
    destination: 'taxua',
    location: 'Hà Nội ↔ Tà Xùa',
    category: 'combo',
    categoryLabel: 'Combo',
    featured: true,
    badge: 'Bán chạy',
    description: 'Trọn gói xe cabin khứ hồi + 1 đêm homestay kính trung tâm + ăn sáng + tư vấn cung săn mây 24/7.',
    fullDescription:
      'Lựa chọn tối ưu cho chuyến đi cuối tuần gọn nhẹ: xuất phát 21h tối thứ 6 từ Hà Nội, sáng thứ 7 đón mây ngay tại phòng, chiều check-in Thảo Nguyên & Mỏm Cá Heo, trưa chủ nhật lên xe về Hà Nội.',
    price: 641000,
    originalPrice: 790000,
    unit: '/khách',
    rating: 5.0,
    reviewCount: 216,
    roomsLeft: 6,
    image: '/images/stay-panorama-deck.webp',
    gallery: ['/images/stay-panorama-deck.webp', '/images/exp-night-cabin.webp', '/images/hero-taxua.webp'],
    amenities: ['Xe cabin khứ hồi', 'Xe trung chuyển Bắc Yên', 'Homestay kính trung tâm', 'Bữa sáng đặc sản', 'Bản đồ săn mây chi tiết'],
    packages: [
      { id: 'basic', name: 'Combo Tiêu Chuẩn 2N1Đ', detail: 'Xe cabin khứ hồi + Homestay trung tâm view núi', price: 641000 },
      { id: 'plus', name: 'Combo Panorama + Xe Máy', detail: 'Thêm 2 ngày xe máy Honda giao tận cửa + phòng Đỉnh Gió', price: 960000 },
      { id: 'vip', name: 'Combo Nghỉ Dưỡng 3N2Đ', detail: '2 đêm bungalow kính + 1 bữa lẩu gà đen + xe cabin đôi', price: 1490000 },
    ],
    coordinates: '21.2660° N, 104.4385° E',
  },
  {
    id: 'da-sương-retreat-yty',
    title: 'Đá Sương Retreat Y Tý',
    destination: 'yty',
    location: 'Ngải Thầu · Y Tý',
    category: 'homestay',
    categoryLabel: 'Homestay',
    featured: true,
    badge: 'Nổi bật',
    description: 'Kiến trúc tường đất trình tường kết hợp kính tối giản giữa vườn mận cổ, nhìn thẳng biển mây Ngải Thầu.',
    fullDescription:
      'Ẩn mình trên triền đá yên tĩnh cách trung tâm Y Tý 2km, Đá Sương giữ trọn hơi thở kiến trúc Hà Nhì nhưng đầy đủ tiện nghi nghỉ dưỡng: sàn sưởi gỗ, lò sưởi củi thật và không gian đọc sách nhìn ra mây.',
    price: 1250000,
    originalPrice: 1450000,
    unit: '/đêm',
    rating: 4.9,
    reviewCount: 63,
    roomsLeft: 2,
    image: '/images/stay-retreat-garden.webp',
    gallery: ['/images/stay-retreat-garden.webp', '/images/hero-yty.webp', '/images/stay-timber-loft.webp'],
    amenities: ['Lò sưởi củi thật', 'Tường đất cách nhiệt', 'Trà chiều miễn phí', 'View rừng nguyên sinh', 'Đưa đón chợ phiên'],
    packages: [
      { id: 'garden', name: 'Phòng Vườn Mận (2 khách)', detail: 'Ban công đá, sàn sưởi ấm, bữa sáng bản địa', price: 1250000 },
      { id: 'ridge', name: 'Villa Đỉnh Mây (2–4 khách)', detail: 'Bồn tắm ngâm lá thuốc người Dao đỏ + lò sưởi riêng', price: 1850000 },
    ],
    coordinates: '22.6411° N, 103.6214° E',
  },
  {
    id: 'banmay-glamping-dome',
    title: 'Đồi Gió Cloud Glamping',
    destination: 'mucangchai',
    location: 'Đèo Khau Phạ · Mù Cang Chải',
    category: 'homestay',
    categoryLabel: 'Homestay',
    featured: true,
    badge: 'Mới mở',
    description: 'Lều vòm trong suốt dựng trên sàn gỗ giữa lưng chừng mây, ngắm sao đêm & bình minh trên thung lũng Lìm Mông.',
    fullDescription:
      'Trải nghiệm cắm trại sang trọng không lo lạnh gió: lều 2 lớp cách nhiệt có máy sưởi, chăn lông vũ, WC khép kín riêng từng sàn gỗ và set nướng BBQ buổi tối dưới bầu trời đầy sao.',
    price: 890000,
    originalPrice: 1050000,
    unit: '/đêm',
    rating: 4.9,
    reviewCount: 51,
    roomsLeft: 3,
    image: '/images/stay-cloud-camp.webp',
    gallery: ['/images/stay-cloud-camp.webp', '/images/hero-mucangchai.webp', '/images/exp-highland-dinner.webp'],
    amenities: ['Lều vòm ngắm sao', 'Sưởi ấm & chăn lông vũ', 'WC khép kín riêng', 'BBQ dưới đèn dây', 'Ngắm dù lượn Khau Phạ'],
    packages: [
      { id: 'dome2', name: 'Dome Đôi Ngắm Sao (2 khách)', detail: 'Kèm ăn sáng + cafe pha phin buổi sáng', price: 890000 },
      { id: 'domebbq', name: 'Dome Đôi + Set BBQ Tối', detail: 'Trọn gói nghỉ đêm + set nướng gà đồi, thịt xiên, rượu táo mèo', price: 1290000 },
    ],
    coordinates: '21.7510° N, 104.2422° E',
  },
  {
    id: 'timber-loft-dongvan',
    title: 'Nhà Gỗ Nho Quế Loft',
    destination: 'hagiang',
    location: 'Đồng Văn · Hà Giang',
    category: 'homestay',
    categoryLabel: 'Homestay',
    featured: true,
    badge: 'Nổi bật',
    description: 'Loft gỗ thông ấm áp phong cách Bắc Âu giữa cao nguyên đá, cách phố cổ Đồng Văn 5 phút di chuyển.',
    fullDescription:
      'Không gian nghỉ ngơi lý tưởng sau một ngày dài chạy đèo Hà Giang Loop. Giường êm, nước nóng áp lực cao, cửa kính vòm nhìn ra rừng thông và bãi đỗ xe máy có mái che an toàn.',
    price: 590000,
    originalPrice: 680000,
    unit: '/đêm',
    rating: 4.8,
    reviewCount: 112,
    roomsLeft: 5,
    image: '/images/stay-timber-loft.webp',
    gallery: ['/images/stay-timber-loft.webp', '/images/hero-hagiang.webp', '/images/exp-motorbike.webp'],
    amenities: ['Phòng gỗ thông thơm ấm', 'Nước nóng mạnh', 'Bãi đỗ xe có mái che', 'Gần phố cổ Đồng Văn', 'Giặt sấy nhanh'],
    packages: [
      { id: 'loft2', name: 'Phòng Loft Đôi (2 khách)', detail: 'Cửa kính vòm, đèn ấm, ăn sáng bánh cuốn trứng', price: 590000 },
      { id: 'loft4', name: 'Phòng Nhóm Bạn (4 khách)', detail: '2 giường lớn, ban công phơi đồ đi phượt tiện lợi', price: 980000 },
    ],
    coordinates: '23.2775° N, 105.3632° E',
  },
  {
    id: 'gbike-highland-rental',
    title: 'Thuê Xe Máy Địa Hình PG1 & Wave',
    destination: 'hagiang',
    location: 'Giao tận cửa · Tà Xùa / Hà Giang / MCC',
    category: 'motorbike',
    categoryLabel: 'Thuê xe máy',
    featured: true,
    badge: 'Giao tận nơi',
    description: 'Dàn xe đời mới Honda Wave RSX, Yamaha PG1, XR150 bảo dưỡng phanh lốp trước mỗi chuyến, tặng 2 mũ 3/4.',
    fullDescription:
      'Đội kỹ thuật kiểm tra phanh, nhông xích, đèn trợ sáng trước khi bàn giao. Giao nhận linh hoạt ngay tại điểm xuống xe cabin hoặc cửa homestay, thủ tục gọn nhẹ chỉ cần CCCD ảnh.',
    price: 180000,
    originalPrice: 220000,
    unit: '/ngày',
    rating: 4.9,
    reviewCount: 184,
    roomsLeft: 9,
    image: '/images/exp-motorbike.webp',
    gallery: ['/images/exp-motorbike.webp', '/images/exp-trekking-ridge.webp'],
    amenities: ['Xe đời 2024–2025', '2 mũ 3/4 + áo mưa + dây chằng', 'Hỗ trợ cứu hộ 24/7', 'Giao nhận tận homestay', 'Bảo dưỡng phanh định kỳ'],
    packages: [
      { id: 'wave', name: 'Honda Wave RSX / Blade 110cc', detail: 'Nhẹ, khỏe leo dốc, tiết kiệm xăng cho 1–2 người', price: 180000 },
      { id: 'pg1', name: 'Yamaha PG-1 Scrambler', detail: 'Gầm cao, lốp gai bám đường sương mù, chụp hình siêu đẹp', price: 290000 },
      { id: 'xr150', name: 'Honda XR150L Cào Cào', detail: 'Chuyên trị cung Hà Giang Loop & đường off-road Y Tý', price: 480000 },
    ],
    coordinates: '22.8233° N, 104.9836° E',
  },
  {
    id: 'tour-song-lung-trekking',
    title: 'Tour Trekking Sống Lưng & Trà Shan Tuyết',
    destination: 'taxua',
    location: 'Háng Đồng · Tà Xùa',
    category: 'tour',
    categoryLabel: 'Tour bản địa',
    featured: true,
    badge: 'Bản địa',
    description: 'Dẫn đường người H’Mông đưa đi săn bình minh Sống Lưng Khủng Long, ghé rừng trà cổ 300 tuổi & ăn trưa bản địa.',
    fullDescription:
      'Hành trình trong ngày cùng porter địa phương am hiểu từng góc mây đẹp và an toàn. Bao gồm xe ôm vượt dốc Háng Đồng, nước uống, gậy trekking, thưởng trà Shan Tuyết cổ thụ và bữa trưa gà đen nướng.',
    price: 490000,
    originalPrice: 580000,
    unit: '/khách',
    rating: 5.0,
    reviewCount: 89,
    roomsLeft: 7,
    image: '/images/exp-trekking-ridge.webp',
    gallery: ['/images/exp-trekking-ridge.webp', '/images/exp-tea-hill.webp', '/images/exp-highland-dinner.webp'],
    amenities: ['Guide người bản địa', 'Xe ôm trung chuyển dốc', 'Trà Shan Tuyết cổ thụ', 'Bữa trưa đặc sản', 'Chụp ảnh góc đẹp miễn phí'],
    packages: [
      { id: 'half', name: 'Tour Săn Mây Nửa Ngày (05:30–11:30)', detail: 'Sống Lưng Khủng Long + cafe Đỉnh Gió', price: 320000 },
      { id: 'full', name: 'Tour Trọn Ngày + Rừng Trà Cổ Thụ', detail: 'Sống Lưng + Đồi trà Shan Tuyết + Bữa trưa lẩu gà đen', price: 490000 },
    ],
    coordinates: '21.2981° N, 104.4552° E',
  },
]

export const CHECKIN_SPOTS: CheckinSpot[] = [
  {
    id: 'song-lung',
    name: 'Sống Lưng Khủng Long',
    destination: 'taxua',
    altitude: '1.600 m',
    bestTime: '05:45 – 07:30',
    distanceFromCenter: '13 km (Háng Đồng)',
    difficulty: 'Đèo dốc',
    cloudScore: 96,
    x: 22,
    y: 28,
    image: '/images/exp-trekking-ridge.webp',
    summary: 'Sống núi hẹp uốn lượn dài gần 1,5km nhô lên giữa hai thung lũng mây sâu hun hút.',
    tips: 'Nên thuê xe ôm bản địa xuống đoạn dốc cuối nếu trời ẩm sương, mang giày bám tốt.',
  },
  {
    id: 'dinh-gio',
    name: 'Đỉnh Gió & Cafe Hoàng Hôn',
    destination: 'taxua',
    altitude: '1.780 m',
    bestTime: '16:30 – 17:45',
    distanceFromCenter: '3 km (Đường bê tông)',
    difficulty: 'Dễ đi',
    cloudScore: 91,
    x: 38,
    y: 44,
    image: '/images/exp-cafe-clouds.webp',
    summary: 'Tổ hợp các quán cafe gỗ cheo leo vách núi nhìn thẳng mặt trời lặn xuống biển mây vàng rực.',
    tips: 'Đặt bàn ngoài hiên trước 16:00 cuối tuần để có góc chụp ngược sáng đẹp nhất.',
  },
  {
    id: 'thao-nguyen',
    name: 'Thảo Nguyên & Mỏm Cá Heo',
    destination: 'taxua',
    altitude: '1.650 m',
    bestTime: '14:30 – 17:00',
    distanceFromCenter: '11 km (Hướng Xím Vàng)',
    difficulty: 'Vừa phải',
    cloudScore: 84,
    x: 29,
    y: 66,
    image: '/images/hero-taxua.webp',
    summary: 'Đồi cỏ xanh trải dài vô tận cạnh mỏm đá nhô ra như mũi cá heo hướng về phía đại ngàn.',
    tips: 'Gộp cung Cây Cô Đơn – Mỏm Cá Heo – Thảo Nguyên trọn một buổi chiều rất thuận đường.',
  },
  {
    id: 'rung-tra-co',
    name: 'Đồi Chè Shan Tuyết Cổ Thụ',
    destination: 'taxua',
    altitude: '1.920 m',
    bestTime: '08:00 – 10:30',
    distanceFromCenter: '9 km (Bản Bẹ)',
    difficulty: 'Vừa phải',
    cloudScore: 86,
    x: 47,
    y: 59,
    image: '/images/exp-tea-hill.webp',
    summary: 'Những gốc trà cổ hàng trăm năm tuổi phủ rêu phong xanh mướt trong làn sương sớm.',
    tips: 'Ghé nhà người H’Mông thưởng thức ấm trà sao tay nóng hổi và mua trà đầu xuân.',
  },
  {
    id: 'ngai-thau',
    name: 'Biển Mây Ngải Thầu Thượng',
    destination: 'yty',
    altitude: '2.300 m',
    bestTime: '06:00 – 08:30',
    distanceFromCenter: '5 km từ Y Tý',
    difficulty: 'Vừa phải',
    cloudScore: 94,
    x: 56,
    y: 26,
    image: '/images/hero-yty.webp',
    summary: 'Bản cao nhất Việt Nam nơi biển mây trôi ngay ngang tầm mắt, chạm sát hiên nhà trình tường.',
    tips: 'Sáng sớm nhiệt độ thường dưới 10°C, nhớ chuẩn bị găng tay và áo khoác gió dày.',
  },
  {
    id: 'deo-khau-pha',
    name: 'Đèo Khau Phạ & Lìm Mông',
    destination: 'mucangchai',
    altitude: '1.500 m',
    bestTime: '07:00 – 09:30',
    distanceFromCenter: '18 km từ Tú Lệ',
    difficulty: 'Dễ đi',
    cloudScore: 83,
    x: 68,
    y: 54,
    image: '/images/hero-mucangchai.webp',
    summary: 'Một trong tứ đại đỉnh đèo Tây Bắc với thung lũng ruộng bậc thang Lìm Mông rực rỡ dưới chân.',
    tips: 'Điểm bay dù lượn mở cửa vào cuối tuần; nên đặt slot bay trước ít nhất 3 ngày.',
  },
  {
    id: 'ma-pi-leng',
    name: 'Đèo Mã Pí Lèng & Hẻm Tu Sản',
    destination: 'hagiang',
    altitude: '1.500 m',
    bestTime: '07:30 – 10:30',
    distanceFromCenter: '15 km từ Đồng Văn',
    difficulty: 'Đèo dốc',
    cloudScore: 88,
    x: 82,
    y: 34,
    image: '/images/hero-hagiang.webp',
    summary: 'Vách đá tai mèo dựng đứng nhìn xuống dòng sông Nho Quế xanh ngọc bích sâu gần 800m.',
    tips: 'Kết hợp đi thuyền qua hẻm vực Tu Sản lúc 9h–11h khi mặt trời chiếu thẳng xuống mặt nước.',
  },
  {
    id: 'bep-am-vung-cao',
    name: 'Bếp Lửa & Lẩu Gà Đen Bản Địa',
    destination: 'taxua',
    altitude: '1.580 m',
    bestTime: '18:30 – 21:00',
    distanceFromCenter: 'Ngay trung tâm bản',
    difficulty: 'Dễ đi',
    cloudScore: 79,
    x: 72,
    y: 74,
    image: '/images/exp-highland-dinner.webp',
    summary: 'Bữa tối ấm bụng giữa cái lạnh 11°C với lẩu gà đen nấm rừng, cải mèo ngọt và thịt nướng mắc khén.',
    tips: 'Gọi đặt nồi gà đen trước 2 tiếng để quán hầm xương ngọt chuẩn vị nhất.',
  },
]

export const INITIAL_REVIEWS: TravelerReview[] = [
  {
    id: 'rev-1',
    author: 'Mai Linh Nguyễn',
    avatarInitials: 'ML',
    avatarBg: '#226e4b',
    date: '05/12/2026',
    tag: 'Đề xuất',
    rating: 5,
    ratingLabel: 'Tuyệt vời',
    destination: 'taxua',
    content:
      'Trải nghiệm quá ưng từ lúc đặt combo tới lúc lên đỉnh! Xe cabin 21h đi cực êm, 5h15 sáng mở cửa homestay đã thấy nguyên biển mây tràn sát ban công. Thông tin rõ ràng, dự báo mây trên web chuẩn sát luôn.',
    photos: ['/images/hero-taxua.webp', '/images/stay-cloud-villa.webp', '/images/exp-cafe-clouds.webp', '/images/exp-highland-dinner.webp'],
    hostReply:
      'Cảm ơn Mai Linh đã chọn BảnMây và để lại bộ ảnh biển mây siêu đẹp! Rất vui vì chuyến săn mây đầu mùa của nhóm suôn sẻ từ xe tới phòng. Hẹn gặp lại bạn ở cung Y Tý nhé!',
  },
  {
    id: 'rev-2',
    author: 'Diệu Anh Đinh',
    avatarInitials: 'DA',
    avatarBg: '#164632',
    date: '03/12/2026',
    tag: 'Combo 2N1Đ',
    rating: 5,
    ratingLabel: 'Rất hài lòng',
    destination: 'taxua',
    content:
      'Nhóm mình 4 người dùng công cụ tính chi phí trên web rồi đặt luôn combo 2N1Đ kèm 2 xe PG1. Xe máy mới tinh, phanh ăn, leo dốc Sống Lưng Khủng Long khỏe re. Các anh chị hỗ trợ nhắn giờ mây lên cực kỳ nhiệt tình.',
    photos: ['/images/exp-motorbike.webp', '/images/exp-trekking-ridge.webp', '/images/stay-pine-village.webp', '/images/stay-panorama-deck.webp'],
    hostReply:
      'Cảm ơn team Diệu Anh nhiều lắm! Dàn PG1 vừa mới bảo dưỡng phanh lốp tuần trước nên chạy đèo cực đã luôn. Chúc nhóm có thêm nhiều chuyến vùng cao thật rực rỡ!',
  },
  {
    id: 'rev-3',
    author: 'Quang Huy Trần',
    avatarInitials: 'QH',
    avatarBg: '#c2410c',
    date: '29/11/2026',
    tag: 'Hà Giang Loop',
    rating: 5,
    ratingLabel: 'Đáng tiền',
    destination: 'hagiang',
    content:
      'Đặt xe cabin đêm lên TP. Hà Giang lúc 3h30 sáng được vào phòng nghỉ miễn phí tắm rửa rồi 7h lấy xe chạy Đồng Văn luôn. Homestay loft gỗ ở Đồng Văn nước nóng mạnh, đệm ấm, cứu rỗi sau 120km chạy đèo!',
    photos: ['/images/hero-hagiang.webp', '/images/stay-timber-loft.webp', '/images/exp-night-cabin.webp', '/images/exp-motorbike.webp'],
    hostReply:
      'Cảm ơn Quang Huy đã tin tưởng BảnMây cho chuyến Hà Giang Loop! Hẹn lần tới rủ thêm hội bạn quay lại mùa hoa đào nở nhé!',
  },
  {
    id: 'rev-4',
    author: 'Ngọc Ánh Trương',
    avatarInitials: 'NA',
    avatarBg: '#1b583d',
    date: '25/11/2026',
    tag: 'Y Tý · Săn mây',
    rating: 5,
    ratingLabel: 'Xuất sắc',
    destination: 'yty',
    content:
      'Mê Đá Sương Retreat ở Y Tý quá trời ơi! Tường đất ấm sực, tối ngồi bên lò sưởi củi uống trà Shan Tuyết còn sáng mở rèm ra mây ùa vào tận cửa. Lịch trình web gợi ý hợp lý, không bị chạy sô mệt mỏi.',
    photos: ['/images/stay-retreat-garden.webp', '/images/hero-yty.webp', '/images/exp-tea-hill.webp', '/images/stay-cloud-camp.webp'],
    hostReply:
      'Cảm ơn Ngọc Ánh nhiều nha! Y Tý mùa này đúng chất chậm rãi và bình yên nhất trong năm. Rất vui vì bạn đã có kỳ nghỉ nạp lại năng lượng trọn vẹn!',
  },
]

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'art-san-may-tai-phong',
    title: 'Homestay vùng cao view biển mây đẹp: 8 tọa độ săn mây ngay tại giường',
    excerpt:
      'Tổng hợp các căn bungalow kính tại Đỉnh Gió, Mống Vàng và Ngải Thầu Thượng có hướng đón bình minh chuẩn, giá từ 520.000đ/đêm, kèm kinh nghiệm chọn tầng.',
    readTime: '6 phút đọc',
    date: '04/12/2026',
    category: 'Lưu trú & Săn mây',
    image: '/images/stay-cloud-villa.webp',
    sections: [
      {
        heading: '1. Vì sao hướng cửa kính quyết định 80% khả năng săn mây?',
        body: 'Ở độ cao 1.600m – 2.200m, biển mây thường tụ đặc nhất ở thung lũng hướng Đông Nam trước 7h30 sáng. Những căn homestay tại khu Đỉnh Gió (Tà Xùa) hay triền Ngải Thầu Thượng (Y Tý) quay mặt về thung lũng giúp bạn chỉ cần kéo rèm lúc 5h45 là chạm ngay biển mây cuồn cuộn mà không phải chạy xe giữa trời lạnh 10°C.',
      },
      {
        heading: '2. Checklist tiện nghi bắt buộc khi đi mùa đông vùng cao',
        body: 'Đừng chỉ nhìn ảnh view rộng — hãy kiểm tra 3 yếu tố thực tế: đệm sưởi điện hoặc máy sưởi dầu, cửa kính 2 lớp kín gió (tránh gió rít ban đêm) và bình nóng lạnh dung tích lớn. Tất cả homestay đối tác của BảnMây đều được kiểm định trực tiếp 3 tiêu chí này trước mỗi mùa mây.',
      },
      {
        heading: '3. Mẹo đặt phòng cuối tuần không bị "cháy" căn đẹp',
        body: 'Các căn kính tràn viền thường hết trước 10–14 ngày vào thứ Sáu và thứ Bảy. Nếu đi được vào Chủ Nhật – Thứ Hai hoặc giữa tuần, giá giảm 15–20% mà các điểm check-in như Thảo Nguyên hay Đỉnh Gió lại cực kỳ vắng, chụp ảnh trọn khung hình không dính người.',
      },
    ],
  },
  {
    id: 'art-thue-xe-may-deo',
    title: 'Kinh nghiệm thuê xe máy đi đèo Tây Bắc: Chọn Wave, PG-1 hay XR150?',
    excerpt:
      'So sánh thực tế độ bám đường, lực kéo leo dốc 15% và chi phí thuê từ 180.000đ/ngày tại Tà Xùa, Mù Cang Chải và Hà Giang cùng các mẹo đổ đèo an toàn.',
    readTime: '5 phút đọc',
    date: '01/12/2026',
    category: 'Di chuyển & An toàn',
    image: '/images/exp-motorbike.webp',
    sections: [
      {
        heading: '1. Không bao giờ chạy xe tay ga đổ đèo dài',
        body: 'Xe tay ga không có khả năng hãm bằng động cơ (phanh số), dễ bị cháy má phanh trên những con dốc kéo dài 10–15km như Háng Đồng hay Mã Pí Lèng. Xe số phổ thông (Honda Wave RSX/Blade) hoặc dòng scrambler số tròn (Yamaha PG-1) luôn là lựa chọn an toàn và dễ làm chủ nhất.',
      },
      {
        heading: '2. Nên chọn dòng xe nào theo cung đường?',
        body: 'Với cung Tà Xùa và Mù Cang Chải đường bê tông đẹp, Honda Wave RSX (180k/ngày) hoàn toàn dư sức chở 2 người. Nếu muốn lốp gai bám đường sương mù, gầm cao đi Háng Đồng và lên hình chất chơi, Yamaha PG-1 (290k/ngày) cực đáng thử. Riêng cung off-road Y Tý hoặc nhóm chạy Hà Giang Loop dài ngày, Honda XR150L sẽ giúp bạn đỡ mỏi lưng hơn hẳn.',
      },
      {
        heading: '3. Nguyên tắc "lên số nào, xuống số đó"',
        body: 'Khi đổ đèo dốc, hãy về số 2 hoặc số 1 để máy ghì tốc độ tự nhiên, kết hợp nhấp nhả cả phanh trước và phanh sau — tuyệt đối không rà phanh liên tục. Kiểm tra đèn pha, xi-nhan và áo mưa gọn nhẹ trước khi rời trung tâm bản.',
      },
    ],
  },
  {
    id: 'art-so-sanh-diem-san-may',
    title: 'So sánh 4 thiên đường săn mây miền Bắc: Tà Xùa, Y Tý, Mù Cang Chải & Hà Giang',
    excerpt:
      'Đi lần đầu nên chọn cung nào? Bảng so sánh chi tiết thời gian di chuyển từ Hà Nội, mùa đẹp nhất, độ khó cung đường và ngân sách 2N1Đ – 3N2Đ.',
    readTime: '7 phút đọc',
    date: '27/11/2026',
    category: 'Cẩm nang chọn cung',
    image: '/images/exp-cafe-clouds.webp',
    sections: [
      {
        heading: '1. Tà Xùa (2N1Đ) — Lựa chọn số 1 cho người ít thời gian',
        body: 'Chỉ cách Hà Nội 200km, đi xe cabin tối thứ Sáu là sáng thứ Bảy đã có mặt trên đỉnh mây. Hệ sinh thái homestay kính, quán cafe view hoàng hôn và đồ ăn nóng cực kỳ phát triển, hợp cả cặp đôi lẫn nhóm bạn mới đi Tây Bắc lần đầu. Ngân sách chỉ từ 1,2 – 1,8 triệu/người.',
      },
      {
        heading: '2. Y Tý & Mù Cang Chải (3N2Đ) — Mộc mạc, sâu lắng và đậm bản sắc',
        body: 'Nếu bạn yêu sự nguyên sơ của bản nhà trình tường Hà Nhì, rừng già rêu phong thì Y Tý là "chân ái". Còn nếu mê sắc vàng ruộng bậc thang, đèo Khau Phạ và trải nghiệm dù lượn kết hợp tắm khoáng nóng Tú Lệ thì Mù Cang Chải xứng đáng đứng đầu danh sách.',
      },
      {
        heading: '3. Hà Giang Loop (3N2Đ – 4N3Đ) — Hùng vĩ nhất đời người phải đi một lần',
        body: 'Quãng đường lái xe dài hơn (300–350km vòng cung) nhưng đổi lại là cảnh quan hẻm vực Tu Sản, sông Nho Quế và cao nguyên đá Đồng Văn không nơi nào sánh kịp. Nếu chưa quen tay lái đèo, bạn hoàn toàn có thể đặt Easy Rider tài xế bản địa đi kèm.',
      },
    ],
  },
]

export const QUICK_LOOKUP_TAGS = [
  { label: 'Dự báo biển mây 7 ngày', action: 'weather' as const },
  { label: 'Bản đồ check-in vùng cao', action: 'map' as const },
  { label: 'Lập lịch trình & tính chi phí', action: 'planner' as const },
  { label: 'Xe cabin đêm khứ hồi', action: 'cabin' as const },
  { label: 'Tra cứu đơn đặt', action: 'lookup' as const },
  { label: 'Cam kết dịch vụ 100%', action: 'guarantee' as const },
]

export const SAMPLE_BOOKINGS: BookingRecord[] = [
  {
    code: 'BM-2026-1024',
    createdAt: '06/12/2026 · 20:15',
    serviceTitle: 'Combo Săn Mây Trọn Gói 2N1Đ',
    categoryLabel: 'Combo',
    destinationName: 'Tà Xùa · Sơn La',
    packageName: 'Combo Panorama + Xe Máy',
    pickupCity: 'Hà Nội',
    checkIn: '2026-12-12',
    checkOut: '2026-12-13',
    guests: 2,
    addMotorbike: true,
    addCabinBus: true,
    customerName: 'Nguyễn Minh Quân',
    phone: '0987654321',
    note: 'Nhờ xếp cabin đôi tầng 1 giúp mình nhé',
    totalPrice: 1920000,
    status: 'Đã xác nhận',
  },
]

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ'
}
