import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, Mountain } from 'lucide-react'
import type { DestinationId, DestinationInfo } from '../../data/travelData'
import { SPOTS } from './spots'
import './journey.css'

interface ScrollJourneyProps {
  destinations: DestinationInfo[]
  onViewStays: (id: DestinationId) => void
  onPlanTrip: (id: DestinationId) => void
  lang: 'vi' | 'en'
}

const MOMENTS: Record<DestinationId, { time: string; find: string }> = {
  taxua: { time: '05:45 · Bình minh', find: 'Sống lưng khủng long vươn khỏi biển mây' },
  yty: { time: '08:00 · Sớm trong', find: 'Bản làng sáng đèn bên sườn núi' },
  mucangchai: { time: '17:00 · Giờ vàng', find: 'Ruộng bậc thang vàng óng mùa lúa chín' },
  hagiang: { time: '20:00 · Đêm sao', find: 'Đèn trời, núi đá và ánh xe trên đèo' },
}

export function ScrollJourney({ destinations, onViewStays, onPlanTrip, lang }: ScrollJourneyProps) {
  const rootRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelsRef = useRef<HTMLDivElement>(null)
  const [still, setStill] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [stop, setStop] = useState(0)
  const [ready, setReady] = useState(false)
  const [focus, setFocus] = useState(-1)
  const focusRef = useRef(focus)
  useEffect(() => {
    focusRef.current = focus
    if (focus < 0) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setFocus(-1)
    const start = window.scrollY
    const scrolled = () => Math.abs(window.scrollY - start) > 40 && setFocus(-1)
    window.addEventListener('keydown', close)
    window.addEventListener('scroll', scrolled, { passive: true })
    return () => {
      window.removeEventListener('keydown', close)
      window.removeEventListener('scroll', scrolled)
    }
  }, [focus])
  const stops = destinations.length

  useEffect(() => {
    const root = rootRef.current!
    const canvas = canvasRef.current
    if (still || !canvas) return

    let scene: ReturnType<typeof import('./journeyScene').createJourney> | undefined
    let disposed = false
    let loading = false
    let visible = false
    let frame = 0
    let last = 0
    let progress = -1
    let pointer = 0
    let pointerTarget = 0

    const target = () => {
      const rect = root.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      return Math.min(Math.max(-rect.top / travel, 0), 1) * stops
    }
    const resize = () => scene?.resize(canvas.clientWidth, canvas.clientHeight)

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const delta = Math.min((now - last) / 1000, 0.1)
      last = now
      const goal = target()
      progress = progress < 0 ? goal : progress + (goal - progress) * (1 - Math.exp(-delta * 6))
      pointer += (pointerTarget - pointer) * 0.05
      const places = scene?.render(progress, now / 1000, pointer, delta, focusRef.current)
      // labels that would collide, or poke out of the top, hang under their dot instead
      const taken: { x: number; y: number }[] = []
      places?.forEach((place, index) => {
        // written straight to the DOM: labels move every frame
        const label = labelsRef.current?.children[index] as HTMLElement | undefined
        if (!label) return
        // keep labels out from behind the story card (left on desktop, bottom on phones)
        const wide = canvas.clientWidth > 720
        const clear = place !== null && (wide
          ? place.x * canvas.clientWidth > canvas.clientWidth * 0.38
          : place.y < 0.42 && place.x > 0.2 && place.x < 0.8)
        label.dataset.show = String(clear || index === focusRef.current)
        if (place && clear) {
          const x = place.x * canvas.clientWidth
          const y = place.y * canvas.clientHeight
          const hits = (centre: number) => taken.some((t) => Math.abs(t.x - x) < 170 && Math.abs(t.y - centre) < 80)
          const below = y < 190 || (hits(y - 70) && !hits(y + 70))
          label.dataset.below = String(below)
          taken.push({ x, y: below ? y + 70 : y - 70 })
        }
        if (place) label.style.transform = `translate(${Math.round(place.x * canvas.clientWidth)}px, ${Math.round(place.y * canvas.clientHeight)}px)`
      })
      setStop(Math.round(progress))
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (scene && visible) frame = requestAnimationFrame(tick)
    }

    // three.js is only downloaded once the visitor gets close to this section
    const load = async () => {
      if (loading) return
      loading = true
      try {
        const { createJourney } = await import('./journeyScene')
        if (disposed) return
        scene = createJourney(canvas)
        resize()
        setReady(true)
        run()
      } catch {
        if (!disposed) setStill(true)
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) void load()
        run()
      },
      { rootMargin: '300px 0px' },
    )
    observer.observe(root)

    const sizes = new ResizeObserver(resize)
    sizes.observe(canvas)
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      // hold the view still while the pointer is on a label, so it can be clicked
      if (labelsRef.current?.contains(e.target as Node)) pointerTarget = pointer
      else pointerTarget = e.clientX / window.innerWidth - 0.5
    }
    window.addEventListener('pointermove', move, { passive: true })

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      sizes.disconnect()
      window.removeEventListener('pointermove', move)
      scene?.dispose()
    }
  }, [still, stops])

  const goTo = (index: number) => {
    const root = rootRef.current!
    const travel = root.offsetHeight - window.innerHeight
    window.scrollTo({ top: root.offsetTop + (travel * index) / stops, behavior: 'smooth' })
  }

  return (
    <section
      ref={rootRef}
      className="bm-journey"
      data-still={still}
      aria-label={lang === 'vi' ? 'Hành trình qua bốn vùng mây' : 'Journey through four cloud regions'}
    >
      {!still && (
        <div className="bm-journey-stage">
          <canvas ref={canvasRef} data-ready={ready} aria-hidden="true" />
          <div ref={labelsRef} className="bm-journey-labels">
            {Object.values(SPOTS).flat().map((spot, index) => (
              <div key={spot.name} data-show="false" data-open={focus === index}>
                <button type="button" aria-expanded={focus === index} onClick={() => setFocus(focus === index ? -1 : index)}>
                  <strong>{spot.name}</strong>
                  <span>{spot.note}</span>
                  {focus === index && <em>{spot.story}</em>}
                  <small>{focus === index ? (lang === 'vi' ? 'Đóng' : 'Close') : (lang === 'vi' ? 'Bấm để đến gần' : 'Tap to fly in')}</small>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {!still && (
        <nav className="bm-journey-rail" aria-label={lang === 'vi' ? 'Chặng hành trình' : 'Journey stops'}>
          <p>
            {lang === 'vi' ? 'Đã khám phá' : 'Discovered'} <strong>{stop}/{stops}</strong>
          </p>
          {destinations.map((d, i) => (
            <button
              key={d.id}
              type="button"
              onClick={() => goTo(i + 1)}
              aria-current={stop === i + 1 ? 'step' : undefined}
              data-found={stop > i}
            >
              <span>{d.name}</span>
            </button>
          ))}
        </nav>
      )}

      <div className="bm-journey-chapters">
        <div className="bm-journey-chapter" data-active={stop === 0}>
          <div className="bm-journey-card">
            <p className="bm-journey-time">{lang === 'vi' ? 'Hành trình săn mây' : 'Cloud hunting journey'}</p>
            <h2>{lang === 'vi' ? 'Càng cuộn xuống, càng đi sâu vào núi.' : 'Scroll on, deeper into the mountains.'}</h2>
            <p>
              {lang === 'vi'
                ? 'Bốn vùng cao, bốn thời khắc trong ngày. Cuộn để bay từ bình minh đến đêm đầy sao.'
                : 'Four highlands, four moments of the day. Scroll to fly from dawn into a starry night.'}
            </p>
            <ChevronDown className="bm-journey-hint" size={28} aria-hidden="true" />
          </div>
        </div>

        {destinations.map((destination, i) => (
          <article key={destination.id} className="bm-journey-chapter" data-active={stop === i + 1}>
            <div className="bm-journey-card">
              <img src={destination.heroImage} alt="" loading="lazy" width={1536} height={1024} />
              <p className="bm-journey-time">{MOMENTS[destination.id].time}</p>
              <h3>{destination.name}</h3>
              <p className="bm-journey-altitude">
                <Mountain size={15} aria-hidden="true" />
                {destination.province} · {destination.altitudeM.toLocaleString('vi-VN')} m
              </p>
              <p>{MOMENTS[destination.id].find}.</p>
              <p className="bm-journey-spots">
                <strong>{lang === 'vi' ? 'Điểm nên ghé' : 'Places to find'}:</strong>{' '}
                {SPOTS[destination.id].map((spot) => spot.name).join(' · ')}
              </p>
              <ul>
                {destination.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <div className="bm-journey-actions">
                <button type="button" onClick={() => onViewStays(destination.id)}>
                  {lang === 'vi' ? 'Xem chỗ ở' : 'See stays'} <ArrowRight size={16} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => onPlanTrip(destination.id)}>
                  {lang === 'vi' ? 'Lên lịch đi' : 'Plan this trip'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
