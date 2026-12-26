import { useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, CircleHelp, Clock3, Flame, Hand, PackageCheck, Sun } from 'lucide-react'
import { formatDate, formatFilterDate, formatPrice, glazes, imageUrl, remaining, workshops, type Booking, type Slot, type Technique } from './studio'
import './experience.css'

const stages = [
  { title: 'Tạo hình', image: 'wheel-card', icon: Hand, time: 'Tại buổi học', detail: 'Bạn chọn dáng, tạo hình và để lại một món gốm ở xưởng. Với lớp vẽ men, bạn làm việc trên phôi đã nung sơ.', alt: 'Tạo dáng một chiếc bát đất trên bàn xoay' },
  { title: 'Hong & nung sơ', image: 'hand', icon: Sun, time: 'Sau buổi học', detail: 'Đất cần khô từ từ trước khi nung sơ. Xưởng xử lý bước này cho các món được tạo hình bằng tay hoặc trên bàn xoay.', alt: 'Những chiếc bát đất mộc tại bàn thao tác' },
  { title: 'Phủ men & nung', image: 'kiln', icon: Flame, time: 'Tại xưởng', detail: 'Xưởng phủ men đã chọn lên món tạo hình và nung lần cuối. Màu và độ bóng hiện rõ khi gốm nguội.', alt: 'Những món gốm trên kệ bên trong lò nung đã nguội' },
  { title: 'Nhận thành phẩm', image: 'studio', icon: PackageCheck, time: 'Sau 2–3 tuần', detail: 'Lớp vẽ men dự kiến nhận sau 2 tuần. Lớp xoay bàn và nặn tay dự kiến nhận sau 3 tuần. Ngày cụ thể hiển thị khi bạn chọn buổi.', alt: 'Kệ bày những món gốm đã hoàn thiện trong xưởng' },
]

export function StudioGuide({ slots, bookings, guests, onBook }: {
  slots: Slot[]; bookings: Booking[]; guests: number; onBook: (slot: Slot, trigger: HTMLButtonElement) => void;
}) {
  const [view, setView] = useState<'process' | 'schedule'>('process')
  const [stageIndex, setStageIndex] = useState(0)
  const stage = stages[stageIndex]
  const dates = [...new Set(slots.map((slot) => slot.date))]
  const [chosenDate, setChosenDate] = useState(dates[0])
  const daySlots = slots.filter((slot) => slot.date === chosenDate).sort((first, second) => first.workshop.time.localeCompare(second.workshop.time))
  const StageIcon = stage.icon

  return <section id="kham-pha-xuong" className="guide wrap" aria-labelledby="guide-heading">
    <div className="guide-header">
      <div>
        <h2 id="guide-heading">Bên trong xưởng gốm</h2>
        <p>Theo dấu món gốm của bạn, hoặc xem các buổi sắp diễn ra tại xưởng.</p>
      </div>
      <div className="guide-switch" role="group" aria-label="Nội dung khám phá xưởng">
        <button type="button" aria-pressed={view === 'process'} onClick={() => setView('process')}><Flame size={17} /> Hành trình gốm</button>
        <button type="button" aria-pressed={view === 'schedule'} onClick={() => setView('schedule')}><CalendarDays size={17} /> Lịch tại xưởng</button>
      </div>
    </div>
    {view === 'process' ? <div className="guide-panel">
      <figure className="guide-photo">
        <img key={stage.image} src={imageUrl(stage.image)} alt={stage.alt} width="768" height="512" loading="lazy" />
        <figcaption><StageIcon size={17} /> {stage.time}</figcaption>
      </figure>
      <div className="guide-steps" role="group" aria-label="Các công đoạn làm gốm">
        {stages.map(({ icon: Icon, title, time }, index) => <button key={title} type="button" aria-pressed={index === stageIndex} onClick={() => setStageIndex(index)}>
          <span className="step-icon"><Icon size={18} /></span>
          <span><strong>{title}</strong><small>{time}</small></span>
          <ArrowRight size={17} />
        </button>)}
      </div>
      <div className="guide-detail" aria-live="polite">
        <strong>{stage.title}</strong>
        <p>{stage.detail}</p>
      </div>
    </div> : <div className="schedule-panel">
      <div className="schedule-heading"><h3>Chọn ngày đến xưởng</h3><p>Số chỗ theo lịch mẫu · nhóm {guests} người</p></div>
      {dates.length > 0 ? <>
        <div className="schedule-dates" role="group" aria-label="Ngày có lớp">
          {dates.map((date) => <button key={date} type="button" aria-pressed={date === chosenDate} onClick={() => setChosenDate(date)}>{formatFilterDate(date)}</button>)}
        </div>
        <ul className="schedule-list" aria-label={`Lịch ${formatDate(chosenDate)}`}>
          {daySlots.map((slot) => {
            const seats = remaining(slot, bookings)
            return <li key={slot.id}>
              <div className="schedule-time"><Clock3 size={17} /><strong>{slot.workshop.time}</strong></div>
              <div><h4>{slot.workshop.title}</h4><p>{slot.workshop.name} · {slot.workshop.minutes} phút · {formatPrice(slot.workshop.price)}/người</p></div>
              <div className="schedule-book">
                <span>{seats ? `${seats} chỗ` : 'Hết chỗ'}</span>
                <button type="button" className="button primary" disabled={seats < guests || guests > slot.workshop.capacity} aria-label={`Đặt ${slot.workshop.name} lúc ${slot.workshop.time}`} onClick={(event) => onBook(slot, event.currentTarget)}>Chọn buổi <ArrowUpRight size={15} /></button>
              </div>
            </li>
          })}
        </ul>
      </> : <p>Chưa có lịch để hiển thị.</p>}
    </div>}
  </section>
}

const glazePoints = ['19%', '51%', '82%']

export function GlazeLibrary({ onFind }: { onFind: (id: Technique) => void }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [light, setLight] = useState(72)
  const active = glazes[activeIndex]
  const workshopName = workshops.find((workshop) => workshop.id === active.workshop)?.name
  return <section id="thu-vien-men" className="glaze-section" aria-labelledby="glaze-heading">
    <div className="glaze-layout wrap">
      <div className="glaze-display">
        <div className="glaze-stage" style={{ '--glaze-light': `${light}%` } as CSSProperties}>
          <img className="glaze-photo" src={imageUrl('glazes')} width="768" height="512" alt="Ba mẫu men gốm đã nung màu kem, xanh rêu và nâu đỏ" loading="lazy" />
          <img className="glaze-light-layer" src={imageUrl('glazes')} width="768" height="512" alt="" loading="lazy" aria-hidden="true" />
          <div className="glaze-pins" role="group" aria-label="Chọn miếng men trong ảnh">
            {glazes.map((glaze, index) => <button key={glaze.id} type="button" aria-label={`Soi ${glaze.name}`} aria-pressed={index === activeIndex} style={{ left: glazePoints[index] }} onClick={() => setActiveIndex(index)}><span /></button>)}
          </div>
        </div>
        <label className="glaze-control">
          <Sun size={19} aria-hidden="true" />
          <span>Ánh sáng mô phỏng</span>
          <input type="range" min="0" max="100" value={light} onChange={(event) => setLight(Number(event.target.value))} />
        </label>
      </div>
      <div className="glaze-copy">
        <h2 id="glaze-heading">Thư viện men</h2>
        <p>Soi từng mẫu để nhìn rõ bề mặt và sắc men sau khi nung.</p>
        <div className="swatches" role="group" aria-label="Chọn mẫu men">
          {glazes.map((glaze, index) => <button type="button" key={glaze.id} aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)}>
            <img src={imageUrl(glaze.id)} width="60" height="60" alt="" loading="lazy" />
            <span>{glaze.name}</span>
          </button>)}
        </div>
        <div className="glaze-detail" aria-live="polite">
          <h3>{active.name}</h3>
          <p className="finish">{active.finish}</p>
          <p>{active.description}</p>
        </div>
        <a className="text-link" href="#tim-lich" onClick={() => onFind(active.workshop)}>Xem lịch {workshopName?.toLocaleLowerCase('vi')} <ArrowUpRight size={17} /></a>
      </div>
    </div>
  </section>
}

const questions = [
  { question: 'Lần đầu làm gốm nên chọn buổi nào?', answer: 'Cả ba lớp đều có hướng dẫn. Chọn nặn tay nếu bạn muốn tự do tạo dáng. Chọn xoay bàn để thử tạo hình trên bàn xoay, hoặc vẽ men nếu bạn muốn tập trung vào màu sắc.' },
  { question: 'Giá lớp đã gồm nguyên liệu và nung gốm chưa?', answer: 'Giá mẫu gồm dụng cụ, đất hoặc phôi gốm, men và công nung một thành phẩm mỗi người.' },
  { question: 'Khi nào mình nhận được món gốm?', answer: 'Buổi vẽ men dự kiến trả gốm sau hai tuần, còn xoay bàn và nặn tay sau ba tuần. Bạn sẽ thấy ngày dự kiến khi chọn một buổi cụ thể.' },
  { question: 'Lịch đặt thử được lưu ở đâu?', answer: 'Mã và thông tin buổi đặt được lưu trên trình duyệt hiện tại. Bạn có thể mở Lịch của bạn để xem lại.' },
]

export function StudioFaq() {
  return <section className="studio-faq wrap" aria-labelledby="faq-heading">
    <div><CircleHelp size={24} aria-hidden="true" /><h2 id="faq-heading">Trước khi đến xưởng</h2></div>
    <div>
      {questions.map(({ question, answer }) => <details key={question}>
        <summary>{question}<span aria-hidden="true" /></summary>
        <p>{answer}</p>
      </details>)}
    </div>
  </section>
}
