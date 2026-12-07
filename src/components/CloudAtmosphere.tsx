import { useEffect, useState, type CSSProperties } from 'react'

interface CloudCurtainIntroProps {
  replayKey: number
  destinationName: string
  altitudeM: number
  tagline?: string
}

const LEFT_FAR_PUFFS = [
  { left: '-8%', top: '-12%', width: '88%', height: '52%' },
  { left: '16%', top: '18%', width: '86%', height: '52%' },
  { left: '-12%', top: '46%', width: '92%', height: '54%' },
  { left: '18%', top: '68%', width: '84%', height: '48%' },
]

const LEFT_NEAR_PUFFS = [
  { left: '12%', top: '-6%', width: '78%', height: '46%' },
  { left: '34%', top: '24%', width: '76%', height: '48%' },
  { left: '2%', top: '48%', width: '82%', height: '46%' },
  { left: '38%', top: '66%', width: '74%', height: '44%' },
  { left: '52%', top: '12%', width: '58%', height: '40%' },
  { left: '56%', top: '44%', width: '54%', height: '38%' },
]

const RIGHT_FAR_PUFFS = [
  { left: '18%', top: '-12%', width: '88%', height: '52%' },
  { left: '-4%', top: '18%', width: '86%', height: '52%' },
  { left: '20%', top: '46%', width: '92%', height: '54%' },
  { left: '-4%', top: '68%', width: '84%', height: '48%' },
]

const RIGHT_NEAR_PUFFS = [
  { left: '10%', top: '-6%', width: '78%', height: '46%' },
  { left: '-10%', top: '24%', width: '76%', height: '48%' },
  { left: '16%', top: '48%', width: '82%', height: '46%' },
  { left: '-12%', top: '66%', width: '74%', height: '44%' },
  { left: '-10%', top: '12%', width: '58%', height: '40%' },
  { left: '-10%', top: '44%', width: '54%', height: '38%' },
]

const PUFF_WHITE =
  'radial-gradient(ellipse at 50% 45%, rgba(255, 255, 255, 0.99) 34%, rgba(240, 247, 244, 0.95) 60%, rgba(240, 247, 244, 0) 76%)'

const PUFF_SUNLIT =
  'radial-gradient(ellipse at 50% 45%, rgba(255, 252, 245, 0.98) 30%, rgba(251, 232, 200, 0.84) 56%, rgba(246, 248, 247, 0) 75%)'

function CloudCurtainRunner({
  destinationName,
  altitudeM,
  tagline,
}: Omit<CloudCurtainIntroProps, 'replayKey'>) {
  const [phase, setPhase] = useState<'blanket' | 'parting' | 'done'>('blanket')

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cancelled = false
    let raf1 = 0
    let raf2 = 0
    let tPart = 0
    let tDone = 0

    const startPartingSequence = () => {
      if (cancelled) return
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          tPart = window.setTimeout(() => {
            if (!cancelled) setPhase('parting')
          }, reduced ? 420 : 650)

          tDone = window.setTimeout(() => {
            if (!cancelled) setPhase('done')
          }, reduced ? 1450 : 3500)
        })
      })
    }

    // Hold the full dense cloud blanket until fonts/initial frame settle (capped at 700ms)
    // so the user ALWAYS sees the clouds covering the scene and then visibly parting open
    const fontsReady = document.fonts?.ready ?? Promise.resolve()
    const cap = new Promise<void>((resolve) => window.setTimeout(resolve, 700))
    Promise.race([fontsReady, cap]).then(startPartingSequence)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      window.clearTimeout(tPart)
      window.clearTimeout(tDone)
    }
  }, [])

  if (phase === 'done') return null

  return (
    <div
      data-phase={phase}
      role="presentation"
      className="bm-curtain-root fixed inset-0 z-50 overflow-hidden"
    >
      {/* Solid atmospheric cloud mist base that opens radially from center */}
      <div className="bm-curtain-mist pointer-events-none absolute inset-0" />

      {/* Warm golden sunrise glow breaking through the parting gap */}
      <div
        aria-hidden="true"
        className="bm-curtain-sunray pointer-events-none absolute inset-0"
      />

      {/* Far Left Cloud Bank (slower deeper parallax) */}
      <div className="bm-curtain-bank bm-bank-l-far pointer-events-none absolute -top-[14%] -left-[12%] h-[134%] w-[68%] will-change-transform">
        {LEFT_FAR_PUFFS.map((p, i) => (
          <div
            key={`lf-${i}`}
            className="absolute rounded-full blur-[26px]"
            style={{
              left: p.left,
              top: p.top,
              width: p.width,
              height: p.height,
              background: PUFF_WHITE,
            }}
          />
        ))}
      </div>

      {/* Far Right Cloud Bank */}
      <div className="bm-curtain-bank bm-bank-r-far pointer-events-none absolute -top-[14%] -right-[12%] h-[134%] w-[68%] will-change-transform">
        {RIGHT_FAR_PUFFS.map((p, i) => (
          <div
            key={`rf-${i}`}
            className="absolute rounded-full blur-[26px]"
            style={{
              left: p.left,
              top: p.top,
              width: p.width,
              height: p.height,
              background: PUFF_WHITE,
            }}
          />
        ))}
      </div>

      {/* Near Left 3D Volumetric Cloud Bank (sweeps fast with 3D perspective) */}
      <div className="bm-curtain-bank bm-bank-l-near pointer-events-none absolute -top-[10%] -left-[10%] h-[128%] w-[66%] will-change-transform">
        {LEFT_NEAR_PUFFS.map((p, i) => (
          <div
            key={`ln-${i}`}
            className="absolute rounded-full blur-[16px]"
            style={{
              left: p.left,
              top: p.top,
              width: p.width,
              height: p.height,
              background: i % 2 === 1 ? PUFF_SUNLIT : PUFF_WHITE,
            }}
          />
        ))}
      </div>

      {/* Near Right 3D Volumetric Cloud Bank */}
      <div className="bm-curtain-bank bm-bank-r-near pointer-events-none absolute -top-[10%] -right-[10%] h-[128%] w-[66%] will-change-transform">
        {RIGHT_NEAR_PUFFS.map((p, i) => (
          <div
            key={`rn-${i}`}
            className="absolute rounded-full blur-[16px]"
            style={{
              left: p.left,
              top: p.top,
              width: p.width,
              height: p.height,
              background: i % 2 === 0 ? PUFF_SUNLIT : PUFF_WHITE,
            }}
          />
        ))}
      </div>

      {/* Center Highland Altitude Stamp */}
      <div className="bm-curtain-stamp-wrap pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-forest-900/12 bg-white/80 px-4 py-1.5 font-mono text-xs font-bold tracking-[0.24em] text-forest-800 uppercase shadow-xs backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-sunset-500" />
          <span>{altitudeM.toLocaleString('vi-VN')} M · BIỂN MÂY VÙNG CAO</span>
        </div>
        <div className="mt-3 text-3xl font-black tracking-tight text-forest-900 sm:text-5xl">
          {tagline ?? 'Vén mây đón bình minh'}{' '}
          <span className="text-sunset-600">{destinationName}</span>
        </div>
        <div className="mt-2 text-xs font-semibold tracking-[0.16em] text-forest-700/80 uppercase">
          BảnMây Travel · Hành trình vùng cao Việt Nam
        </div>
      </div>

      {/* Instant Skip Button (fades immediately when parting begins) */}
      <button
        type="button"
        onClick={() => setPhase('done')}
        className={`bm-glass-light absolute right-5 bottom-5 z-30 rounded-full px-4 py-1.5 text-xs font-bold text-forest-900 transition-opacity duration-300 hover:bg-white ${
          phase === 'parting' ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
        }`}
      >
        Bỏ qua →
      </button>
    </div>
  )
}

/**
 * Automatic 3-phase volumetric opening cloud curtain.
 * Remounts cleanly via `key={replayKey}` on initial load, route/destination transitions, or manual replay.
 */
export function CloudCurtainIntro({
  replayKey,
  destinationName,
  altitudeM,
  tagline,
}: CloudCurtainIntroProps) {
  return (
    <CloudCurtainRunner
      key={replayKey}
      destinationName={destinationName}
      altitudeM={altitudeM}
      tagline={tagline}
    />
  )
}

interface CloudSpec {
  top: string
  width: number
  height: number
  dur: string
  delay: string
  bob: string
  bobDelay: string
  opacity: number
  blur: string
  depth: 'far' | 'mid' | 'near'
}

const HERO_CLOUDS: CloudSpec[] = [
  { top: '14%', width: 460, height: 115, dur: '96s', delay: '-18s', bob: '9s', bobDelay: '0s', opacity: 0.28, blur: '18px', depth: 'far' },
  { top: '30%', width: 390, height: 98, dur: '78s', delay: '-48s', bob: '7.5s', bobDelay: '-2.1s', opacity: 0.34, blur: '16px', depth: 'far' },
  { top: '52%', width: 520, height: 128, dur: '68s', delay: '-12s', bob: '7s', bobDelay: '-1.2s', opacity: 0.44, blur: '18px', depth: 'mid' },
  { top: '64%', width: 440, height: 112, dur: '54s', delay: '-36s', bob: '6.2s', bobDelay: '-3.4s', opacity: 0.48, blur: '16px', depth: 'mid' },
  { top: '72%', width: 640, height: 150, dur: '46s', delay: '-22s', bob: '5.8s', bobDelay: '-0.8s', opacity: 0.56, blur: '22px', depth: 'near' },
  { top: '79%', width: 540, height: 132, dur: '40s', delay: '-6s', bob: '5.4s', bobDelay: '-2.6s', opacity: 0.52, blur: '20px', depth: 'near' },
]

function CloudCluster({ cloud, playing }: { cloud: CloudSpec; playing: boolean }) {
  return (
    <div
      className="bm-cloud-drift absolute left-0 will-change-transform"
      data-playing={playing}
      style={
        {
          top: cloud.top,
          width: `${cloud.width}px`,
          height: `${cloud.height}px`,
          '--dur': cloud.dur,
          animationDelay: cloud.delay,
        } as CSSProperties
      }
    >
      <div
        className="bm-cloud-bob relative h-full w-full"
        data-playing={playing}
        style={
          {
            '--bob': cloud.bob,
            animationDelay: cloud.bobDelay,
            opacity: cloud.opacity,
            filter: `blur(${cloud.blur})`,
          } as CSSProperties
        }
      >
        <span
          className="absolute bottom-0 left-0 h-[56%] w-full rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(244,249,247,0.74) 56%, rgba(244,249,247,0))',
          }}
        />
        <span
          className="absolute top-[10%] left-[16%] h-[68%] w-[48%] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,255,255,0.96), rgba(248,252,250,0.68) 60%, rgba(248,252,250,0))',
          }}
        />
        <span
          className="absolute top-[18%] right-[14%] h-[60%] w-[44%] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,250,242,0.92), rgba(246,248,247,0.62) 60%, rgba(246,248,247,0))',
          }}
        />
      </div>
    </div>
  )
}

export function DriftingCloudsLayer({
  playing,
  depthFilter,
}: {
  playing: boolean
  depthFilter: 'far' | 'mid' | 'near'
}) {
  const clouds = HERO_CLOUDS.filter((c) => c.depth === depthFilter)
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {clouds.map((cloud, idx) => (
        <CloudCluster key={`${depthFilter}-${idx}`} cloud={cloud} playing={playing} />
      ))}
    </div>
  )
}

export function AmbientPageClouds({ playing }: { playing: boolean }) {
  const pageWisps: CloudSpec[] = [
    { top: '24%', width: 460, height: 150, dur: '110s', delay: '-24s', bob: '11s', bobDelay: '0s', opacity: 0.42, blur: '22px', depth: 'far' },
    { top: '58%', width: 520, height: 170, dur: '130s', delay: '-68s', bob: '13s', bobDelay: '-4s', opacity: 0.36, blur: '26px', depth: 'far' },
    { top: '82%', width: 420, height: 140, dur: '95s', delay: '-40s', bob: '9.5s', bobDelay: '-2s', opacity: 0.34, blur: '20px', depth: 'far' },
  ]
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {pageWisps.map((cloud, idx) => (
        <CloudCluster key={`page-${idx}`} cloud={cloud} playing={playing} />
      ))}
    </div>
  )
}
