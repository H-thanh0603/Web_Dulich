import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ChevronRight,
  Cloud,
  CloudSun,
  MapPin,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type { DestinationId, DestinationInfo } from '../data/travelData'
import { DriftingCloudsLayer } from './CloudAtmosphere'

interface HeroSectionProps {
  destinations: DestinationInfo[]
  activeDestination: DestinationInfo
  onSelectDestination: (id: DestinationId) => void
  onOpenWeather: () => void
  onReplayCurtain: () => void
  curtainKey: number
  cloudsPlaying: boolean
  onToggleClouds: () => void
  lang: 'vi' | 'en'
}

export function HeroSection({
  destinations,
  activeDestination,
  onSelectDestination,
  onOpenWeather,
  onReplayCurtain,
  curtainKey,
  cloudsPlaying,
  onToggleClouds,
  lang,
}: HeroSectionProps) {
  const [ambientOn, setAmbientOn] = useState(false)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const stageRef = useRef<HTMLElement>(null)

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {})
    }
  }, [])

  // 3D mouse-driven depth parallax (mutates CSS vars directly — zero React re-renders)
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2 // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2 // -1..1
    el.style.setProperty('--px', nx.toFixed(3))
    el.style.setProperty('--py', ny.toFixed(3))
  }

  const handlePointerLeave = () => {
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--px', '0')
    el.style.setProperty('--py', '0')
  }

  const toggleAmbientSound = () => {
    if (ambientOn) {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.exponentialRampToValueAtTime(
          0.0001,
          audioCtxRef.current.currentTime + 0.35,
        )
        setTimeout(() => {
          audioCtxRef.current?.suspend().catch(() => {})
        }, 380)
      }
      setAmbientOn(false)
      return
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!audioCtxRef.current) {
        const ctx = new AudioCtx()
        const bufferSize = ctx.sampleRate * 2
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        let b0 = 0
        let b1 = 0
        let b2 = 0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          b0 = 0.997 * b0 + white * 0.029
          b1 = 0.985 * b1 + white * 0.032
          b2 = 0.95 * b2 + white * 0.048
          data[i] = (b0 + b1 + b2) * 0.16
        }
        const noise = ctx.createBufferSource()
        noise.buffer = buffer
        noise.loop = true

        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 420

        const gain = ctx.createGain()
        gain.gain.value = 0.001

        noise.connect(filter)
        filter.connect(gain)
        gain.connect(ctx.destination)
        noise.start()

        audioCtxRef.current = ctx
        gainRef.current = gain
      }
      audioCtxRef.current.resume().catch(() => {})
      if (gainRef.current) {
        gainRef.current.gain.exponentialRampToValueAtTime(
          0.14,
          audioCtxRef.current.currentTime + 0.6,
        )
      }
      setAmbientOn(true)
    } catch {
      setAmbientOn(false)
    }
  }

  return (
    <section
      id="top"
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="bm-hero-3d-stage bm-parallax-wrapper relative flex min-h-[700px] flex-col justify-center overflow-hidden bg-forest-night pt-[92px] pb-[136px] sm:h-[91vh] sm:max-h-[880px] sm:pt-[70px] sm:pb-[128px]"
    >
      {/* Layer 0: Full-bleed Mountain Vista with 3D mouse depth + CSS scroll parallax */}
      <div
        className="bm-parallax-scroll pointer-events-none absolute inset-0"
        style={{ '--parallax-y': '90px' } as CSSProperties}
      >
        <div className="bm-hero-layer bm-hero-layer-bg h-full w-full">
          <img
            key={`img-${activeDestination.id}-${curtainKey}`}
            src={activeDestination.heroImage}
            alt={`Khung cảnh biển mây và núi non ${activeDestination.name}, ${activeDestination.province}`}
            fetchPriority="high"
            width={1600}
            height={900}
            className="bm-hero-bg-settle h-full w-full object-cover object-center"
          />
        </div>
        {/* Deep alpine atmospheric scrims */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 32, 23, 0.56) 0%, rgba(16, 42, 31, 0.30) 44%, rgba(16, 42, 31, 0.42) 75%, rgba(246, 248, 247, 0.96) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 22% 48%, rgba(10, 32, 23, 0.48), transparent 72%)',
          }}
        />
      </div>

      {/* Layer 1: Far slow atmospheric clouds behind copy */}
      <div className="bm-hero-layer bm-hero-layer-far pointer-events-none absolute inset-0 z-[2]">
        <DriftingCloudsLayer playing={cloudsPlaying} depthFilter="far" />
      </div>

      {/* Layer 2: Mid volumetric drifting cumulus clouds */}
      <div className="bm-hero-layer bm-hero-layer-mid pointer-events-none absolute inset-0 z-[3]">
        <DriftingCloudsLayer playing={cloudsPlaying} depthFilter="mid" />
      </div>

      {/* Layer 3: Interactive 3D Hero Typography & Controls (unmask synced to parting clouds) */}
      <div
        key={`copy-${curtainKey}`}
        className="bm-hero-layer bm-hero-layer-copy relative z-10 mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-10"
      >
        {/* Top Row: Destination Switcher + Floating Live Cloud Weather Pill */}
        <div
          className="bm-hero-in mb-6 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4"
          style={{ '--d': '0.55s', '--dy': '14px' } as CSSProperties}
        >
          {/* Quick Destination Switcher Pills (Liquid Glass capsule) */}
          <div
            role="group"
            aria-label="Chọn vùng cao muốn khám phá"
            className="bm-glass-pill no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full p-1"
          >
            {destinations.map((dest) => {
              const active = dest.id === activeDestination.id
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => onSelectDestination(dest.id)}
                  aria-pressed={active}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-forest-900 shadow-sm'
                      : 'text-white/90 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{dest.name}</span>
                </button>
              )
            })}
          </div>

          {/* Signature Floating Liquid Glass Weather & Cloud-Hunting Forecast Widget */}
          <button
            type="button"
            onClick={onOpenWeather}
            data-playing={cloudsPlaying}
            className="bm-glass-dark bm-liquid-sheen bm-float-pill group inline-flex items-center gap-3 rounded-full py-2 pr-3 pl-3.5 text-left text-white transition-colors hover:border-sunrise/60"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sunrise/20 text-sunrise">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="flex items-center gap-2">
                <span className="tabular-nums text-base font-extrabold">
                  {activeDestination.currentTemp}°C
                </span>
                <span className="tabular-nums rounded-full bg-forest-500/80 px-2 py-0.5 text-[11px] font-bold text-white">
                  Mây {activeDestination.cloudIndex}%
                </span>
              </span>
              <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-sunrise">
                {lang === 'vi' ? 'DỰ BÁO BIỂN MÂY 7 NGÀY' : '7-DAY CLOUD FORECAST'}
              </span>
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white transition-transform group-hover:translate-x-0.5">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Geo Coordinates Line */}
        <div
          className="bm-hero-in mb-3 flex flex-wrap items-center gap-3 text-[11px] font-bold tracking-[0.16em] text-white/90 uppercase"
          style={{ '--d': '0.68s', '--dy': '14px' } as CSSProperties}
        >
          <span>{activeDestination.eyebrow}</span>
          <span aria-hidden="true" className="hidden h-px w-12 bg-white/40 sm:inline-block" />
          <span className="font-mono font-medium tracking-[0.14em] text-white/80">
            {activeDestination.coords}
          </span>
        </div>

        {/* Monumental Two-Tone Upright Display Headline with Masked 3D Line Unmask */}
        <h1 className="max-w-4xl text-[clamp(2.4rem,5.7vw,4.6rem)] leading-[1.06] font-extrabold tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(10,32,23,0.45)]">
          <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
            <span
              className="bm-hero-line block origin-[0_100%]"
              style={{ '--d': '0.78s' } as CSSProperties}
            >
              {activeDestination.heroTitleLine1}
            </span>
          </span>
          <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
            <span
              className="bm-hero-line block origin-[0_100%] text-sunrise"
              style={{ '--d': '0.92s' } as CSSProperties}
            >
              {activeDestination.heroTitleLine2}
            </span>
          </span>
        </h1>

        {/* Concise Subcopy */}
        <p
          className="bm-hero-in mt-4 max-w-2xl text-base leading-relaxed font-medium text-white/92 sm:text-lg"
          style={{ '--d': '1.08s', '--dy': '16px' } as CSSProperties}
        >
          {activeDestination.heroSubtitle}
        </p>

        {/* Bottom Season Badge, Highlights & Atmospheric Controls Row (always above search dock!) */}
        <div
          className="bm-hero-in mt-6 flex flex-wrap items-center justify-between gap-4"
          style={{ '--d': '1.2s', '--dy': '14px' } as CSSProperties}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-white/92 sm:text-sm">
            <span className="inline-flex items-center rounded-full border border-white/40 bg-forest-night/45 px-3.5 py-1 text-[11px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-sm">
              {activeDestination.seasonBadge}
            </span>
            {activeDestination.highlights.map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sunrise" />
                <span>{item}</span>
              </span>
            ))}
          </div>

          {/* Atmospheric Liquid Glass Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleAmbientSound}
              aria-pressed={ambientOn}
              title={ambientOn ? 'Tắt tiếng gió núi' : 'Bật tiếng gió núi thư giãn'}
              aria-label={ambientOn ? 'Tắt âm thanh gió núi' : 'Bật âm thanh gió núi'}
              className="bm-glass-pill bm-spring-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white"
            >
              {ambientOn ? (
                <Volume2 className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-white/85" aria-hidden="true" />
              )}
              <span>Gió núi</span>
            </button>

            <button
              type="button"
              onClick={onToggleClouds}
              aria-label={cloudsPlaying ? 'Tạm dừng mây trôi' : 'Tiếp tục mây trôi'}
              className="bm-glass-pill bm-spring-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white"
            >
              {cloudsPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                  <span>Dừng mây</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                  <span>Thả mây</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReplayCurtain}
              className="bm-glass-dark bm-spring-btn inline-flex h-8 items-center gap-1.5 rounded-full border-sunrise/45 px-3 text-xs font-bold text-sunrise"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Vén mây lại</span>
            </button>
          </div>
        </div>
      </div>

      {/* Layer 4: Near foreground translucent clouds drifting in front of lower valley */}
      <div className="bm-hero-layer bm-hero-layer-near pointer-events-none absolute inset-0 z-[12]">
        <DriftingCloudsLayer playing={cloudsPlaying} depthFilter="near" />
      </div>
    </section>
  )
}
