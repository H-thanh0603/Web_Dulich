import { useEffect, type CSSProperties } from 'react'

/** Surfaces that catch a highlight under the pointer (styled in glass.css). */
const LIQUID = [
  '.bm-editorial-weather',
  '.bm-editorial-destinations',
  '.bm-editorial-search',
  '.bm-editorial-service',
  '.bm-editorial-service-links a',
  '.bm-journey-card',
].join(',')

// position (%), size (px), seconds per rise, head start (s)
const BUBBLES = [
  [4, 54, 34, 3],
  [13, 22, 26, 17],
  [27, 34, 41, 29],
  [46, 16, 30, 9],
  [63, 28, 37, 22],
  [78, 62, 45, 12],
  [88, 20, 28, 1],
  [95, 38, 39, 31],
]

/** Weightless atmosphere: rising glass bubbles, pointer sheen and lens refraction. */
export function AirLayer() {
  useEffect(() => {
    // only Chromium can bend the backdrop through an SVG filter
    const chromium = 'userAgentData' in navigator
    document.documentElement.classList.toggle('bm-lens', chromium)

    const move = (e: PointerEvent) => {
      const surface = (e.target as Element).closest?.<HTMLElement>(LIQUID)
      if (!surface) return
      const rect = surface.getBoundingClientRect()
      surface.style.setProperty('--mx', `${e.clientX - rect.left}px`)
      surface.style.setProperty('--my', `${e.clientY - rect.top}px`)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="bm-liquid-lens" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="44" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="bm-air" aria-hidden="true">
        {BUBBLES.map(([left, size, seconds, start]) => (
          <span
            key={left}
            style={{ left: `${left}%`, width: size, height: size, '--rise': `${seconds}s`, '--start': `-${start}s` } as CSSProperties}
          />
        ))}
      </div>
    </>
  )
}
