import { useEffect, useRef, useState } from 'react'
import { HelpCircle } from 'lucide-react'

const FAQ_ITEMS = [
  {
    q: 'Đặt xe cabin đêm hay homestay có cần chuyển khoản cọc ngay không?',
    a: 'Không cần chuyển khoản ngay khi gửi yêu cầu. Điều phối viên bản địa sẽ kiểm tra phòng trống thực tế và số khoang cabin còn lại, sau đó gọi xác nhận trong vòng 10 phút. Bạn chỉ cần cọc giữ chỗ sau khi nhận mã đơn BM-... và xác nhận đúng căn/khoang mong muốn.',
  },
  {
    q: 'Tháng nào săn mây Tà Xùa, Y Tý và Mù Cang Chải đẹp nhất?',
    a: 'Mùa biển mây rực rỡ nhất kéo dài từ tháng 10 đến tháng 4 năm sau, đặc biệt sau những đêm có mưa phùn nhẹ hoặc nhiệt độ đêm xuống dưới 13°C, gió dưới 12 km/h. Riêng Mù Cang Chải có thêm mùa nước đổ (tháng 5–6) và mùa lúa chín vàng óng (tháng 9–10).',
  },
  {
    q: 'Xe cabin đêm có đưa thẳng lên tới cửa homestay trên đỉnh không?',
    a: 'Với Tà Xùa và Y Tý, xe cabin giường nằm lớn sẽ dừng ở điểm trung chuyển chân đèo (Bắc Yên hoặc TP. Lào Cai), sau đó xe trung chuyển 16 chỗ chuyên dụng leo dốc đón miễn phí đưa bạn tới tận cửa homestay ở trung tâm bản hoặc khu Đỉnh Gió.',
  },
  {
    q: 'Chưa từng chạy xe máy đường đèo có nên tự lái không?',
    a: 'Nếu tay lái còn yếu hoặc đi vào ngày sương mù dày, bạn nên chọn gói xe ôm tài xế bản địa (Easy Rider) hoặc thuê xe số Honda Wave / Yamaha PG-1 (tuyệt đối không chạy xe tay ga đổ đèo dài). Tài xế người H’Mông thông thuộc từng khúc cua sẽ đưa bạn đi săn mây an toàn và chụp ảnh rất có tâm.',
  },
  {
    q: 'Nếu thời tiết xấu đột xuất hoặc đổi lịch thì chính sách hoàn/dời ngày ra sao?',
    a: 'BảnMây hỗ trợ đổi ngày miễn phí 01 lần khi báo trước tối thiểu 72 giờ trước giờ xe chạy, hoặc hoàn 100% tiền cọc nếu xảy ra thiên tai, sạt lở hay cơ sở lưu trú không đúng hình ảnh cam kết.',
  },
]

/**
 * Native <details> Accordion following modern-web-guidance (accordion):
 * - Non-exclusive <details> so travelers can compare multiple answers without viewport jumps
 * - No heading tags inside <summary> (preserves screen-reader button semantics)
 * - Smooth height animation via ::details-content + interpolate-size: allow-keywords + contain: layout
 * - Closed contents remain findable with native Ctrl+F (content-visibility: hidden)
 * - Accessible Expand All / Collapse All toggle synced via aria-expanded
 */
export function TravelFaqAccordion() {
  const sectionRef = useRef<HTMLElement>(null)
  const [allExpanded, setAllExpanded] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const syncExpanded = () => {
      const items = Array.from(section.querySelectorAll<HTMLDetailsElement>(':scope > div > details'))
      setAllExpanded(items.length > 0 && items.every((d) => d.open))
    }

    // toggle event does not bubble -> listen in capture phase
    section.addEventListener('toggle', syncExpanded, { capture: true })
    return () => section.removeEventListener('toggle', syncExpanded, { capture: true })
  }, [])

  const handleToggleAll = () => {
    const section = sectionRef.current
    if (!section) return
    const nextOpen = !allExpanded
    section
      .querySelectorAll<HTMLDetailsElement>(':scope > div > details')
      .forEach((d) => {
        d.open = nextOpen
      })
    setAllExpanded(nextOpen)
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="bm-faq-heading"
      className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20 lg:px-10"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2
            id="bm-faq-heading"
            className="text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]"
          >
            Giải đáp nhanh trước chuyến đi
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-[15px]">
            Mọi câu trả lời đều hỗ trợ tìm nhanh bằng <kbd className="rounded border border-forest-900/15 bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">Ctrl+F</kbd> ngay cả khi đang đóng.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAll}
          aria-expanded={allExpanded}
          className="bm-spring-btn inline-flex min-h-[40px] items-center gap-2 self-start rounded-full border border-forest-900/15 bg-white px-4 text-xs font-bold text-forest-800 shadow-xs hover:bg-forest-50 sm:self-auto"
        >
          <HelpCircle className="h-4 w-4 text-sunset-600" aria-hidden="true" />
          <span>{allExpanded ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}</span>
        </button>
      </div>

      <div className="bm-accordion mt-6 space-y-3">
        {FAQ_ITEMS.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="rounded-2xl border border-forest-900/10 bg-white shadow-[0_4px_16px_rgba(16,42,30,0.04)] transition-colors open:border-forest-600/30"
          >
            <summary className="bm-accordion-summary px-5 py-4 text-sm font-extrabold text-ink sm:text-[15px]">
              <span>{item.q}</span>
            </summary>
            <div className="px-5 pb-4 pl-11 text-sm leading-relaxed text-ink-muted">
              {item.a}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
