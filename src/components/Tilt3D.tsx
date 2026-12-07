import { useRef, type ReactNode } from 'react'

interface Tilt3DProps {
  children: ReactNode
  className?: string
  maxTilt?: number
  glare?: boolean
}

/**
 * Compositor-friendly 60fps 3D perspective tilt + dynamic warm sunrise sheen.
 * Mutates CSS custom properties directly on the DOM node (zero React re-renders per frame)
 * and only activates for mouse/fine pointers when prefers-reduced-motion is no-preference.
 */
export function Tilt3D({
  children,
  className = '',
  maxTilt = 6.5,
  glare = true,
}: Tilt3DProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width // 0..1
    const py = (e.clientY - rect.top) / rect.height // 0..1
    const ry = (px - 0.5) * maxTilt * 2
    const rx = (0.5 - py) * maxTilt * 2

    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
    el.style.setProperty('--glare-o', '1')
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--glare-o', '0')
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`bm-tilt-card relative ${className}`}
    >
      {children}
      {glare && <div aria-hidden="true" className="bm-tilt-glare pointer-events-none" />}
    </div>
  )
}
