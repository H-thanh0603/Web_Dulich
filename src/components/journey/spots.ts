import type { DestinationId } from '../../data/travelData'

/**
 * Named places pinned into the 3D world. x / dz are world units from the stop,
 * lift raises the label above the ground.
 */
export const SPOTS: Record<DestinationId, { name: string; note: string; x: number; dz: number; lift: number; story?: string }[]> = {
  taxua: [
    { name: 'Sống lưng khủng long', story: 'Dải núi hẹp chạy giữa hai thung lũng. Nên đi lúc khô ráo, mang giày bám tốt.', note: 'Cung đi bộ trên đỉnh núi', x: 19, dz: 6, lift: -4 },
    { name: 'Cây cô đơn', story: 'Một gốc cây đứng riêng trên sườn đồi, điểm dừng quen thuộc để chụp ảnh lúc chiều xuống.', note: 'Điểm ngắm hoàng hôn', x: 9, dz: 1, lift: 5 },
    { name: 'Sàn săn mây', story: 'Dậy sớm trước bình minh để đón lúc mây đầy thung lũng nhất.', note: 'Đón bình minh 05:45', x: 2, dz: 12, lift: 5 },
    { name: 'Đồi chè Shan Tuyết', story: 'Những đồi chè vùng cao, búp phủ lông trắng. Ghé uống một ấm trà nóng.', note: 'Chè cổ thụ vùng cao', x: 9, dz: -20, lift: 2 },
  ],
  yty: [
    { name: 'Nhà trình tường', story: 'Tường đất nện dày giữ ấm mùa đông, mát mùa hè.', note: 'Mái rạ của người Hà Nhì', x: 17, dz: 6, lift: 4 },
    { name: 'Đường vào bản', story: 'Cabin đêm đưa bạn lên tới nơi khi trời vừa sáng.', note: 'Cabin đêm tới nơi', x: 3, dz: 11, lift: 2 },
    { name: 'Ngải Thầu', story: 'Triền núi cao nhìn xuống biển mây, đẹp nhất vào sáng sớm.', note: 'Săn mây 06:00 – 08:15', x: 9, dz: -18, lift: 7 },
    { name: 'Chợ phiên', story: 'Phiên chợ là lúc bà con các bản gặp nhau, mua bán và ăn quà nóng.', note: 'Rau rừng, đồ thổ cẩm', x: 9, dz: 12, lift: 3 },
  ],
  mucangchai: [
    { name: 'Đồi Mâm Xôi', story: 'Những vòng ruộng xếp tầng ôm trọn đỉnh đồi.', note: 'Ruộng bậc thang tròn', x: 17, dz: 0, lift: 2.5 },
    { name: 'Mùa gặt', story: 'Lúa chín vàng, cả bản ra đồng.', note: 'Tháng 9 – 10', x: 11, dz: 10, lift: 2 },
    { name: 'Bản dưới thung', story: 'Ngủ nhà sàn, ăn cơm cùng chủ nhà.', note: 'Ở lại cùng người bản địa', x: -1, dz: -12, lift: 5 },
    { name: 'Dù lượn Khau Phạ', story: 'Ngắm ruộng bậc thang từ trên cao cùng phi công bay đôi.', note: 'Bay trên mùa vàng', x: 14, dz: -8, lift: 9 },
  ],
  hagiang: [
    { name: 'Cột cờ Lũng Cú', story: 'Lá cờ đỏ sao vàng trên đỉnh núi nơi địa đầu Tổ quốc.', note: 'Cực Bắc', x: 12, dz: -12, lift: 9 },
    { name: 'Đường đèo đêm', story: 'Cung đèo uốn lượn. Chạy xe ban đêm cần tay lái quen đường.', note: 'Ánh xe nối nhau', x: 3, dz: 8, lift: 2 },
    { name: 'Hoa tam giác mạch', story: 'Những nương hoa trắng hồng trải dưới chân núi đá.', note: 'Nở tháng 10 – 11', x: 15, dz: 9, lift: 2 },
    { name: 'Bản đá', story: 'Nhà dựng giữa đá, hàng rào xếp tay.', note: 'Tường đá, mái ngói âm dương', x: 16, dz: -2, lift: 4 },
  ],
}
