import { useEffect, useRef, useState } from 'react'
import { HelpCircle } from 'lucide-react'
import { FAQ_ITEMS } from '../data/faq'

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
            Mọi câu trả lời đều hỗ trợ tìm nhanh bằng <kbd className="rounded border border-rule bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium">Ctrl+F</kbd> ngay cả khi đang đóng.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAll}
          aria-expanded={allExpanded}
          className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-rule bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:bg-parchment sm:self-auto"
        >
          <HelpCircle className="h-4 w-4 text-sunset-600" aria-hidden="true" />
          <span>{allExpanded ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}</span>
        </button>
      </div>

      <div className="bm-accordion mt-6 space-y-2.5">
        {FAQ_ITEMS.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="rounded-xl border border-rule bg-surface transition-colors open:border-forest-700/40"
          >
            <summary className="bm-accordion-summary px-5 py-4 text-sm font-semibold text-ink sm:text-[15px]">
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
