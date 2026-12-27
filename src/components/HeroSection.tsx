import { lazy, Suspense, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowDownRight, ArrowUpRight, Box, CloudSun, Image, MapPin, Pause, Play } from 'lucide-react'
import type { DestinationId, DestinationInfo } from '../data/travelData'
import { DriftingCloudsLayer } from './CloudAtmosphere'

const Cloud3DScene = lazy(() => import('./Cloud3DScene'))

interface HeroSectionProps {
  destinations: DestinationInfo[]
  activeDestination: DestinationInfo
  onSelectDestination: (id: DestinationId) => void
  onOpenWeather: () => void
  onOpenCloudMap: () => void
  lang: 'vi' | 'en'
}

const landscapes: Record<DestinationId, { title: string; accent: string; position: string }> = {
  taxua: { title: 'Chạm vào', accent: 'biển mây.', position: '58% 48%' },
  yty: { title: 'Về Y Tý,', accent: 'nghe mây qua hiên.', position: '55% 50%' },
  mucangchai: { title: 'Qua mùa lúa,', accent: 'đón nắng trên đèo.', position: '53% 48%' },
  hagiang: { title: 'Lên Hà Giang,', accent: 'theo đường qua núi.', position: '62% 49%' },
}

export function HeroSection({
  destinations,
  activeDestination,
  onSelectDestination,
  onOpenWeather,
  onOpenCloudMap,
  lang,
}: HeroSectionProps) {
  const [cloudsPlaying, setCloudsPlaying] = useState(true)
  const [view, setView] = useState<'3d' | 'photo' | 'unsupported'>('photo')
  const landscape = landscapes[activeDestination.id]

  // Depth parallax: writes CSS vars directly, so pointer moves cause no re-render
  const setDepth = (el: HTMLElement, x: number, y: number) => {
    el.style.setProperty('--px', x.toFixed(3))
    el.style.setProperty('--py', y.toFixed(3))
  }
  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return
    const rect = e.currentTarget.getBoundingClientRect()
    setDepth(
      e.currentTarget,
      ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    )
  }
  const summary = activeDestination.id === 'taxua'
    ? 'Lên Tà Xùa bằng xe cabin đêm, thức dậy giữa biển mây và tự chọn những điểm dừng cho chuyến đi của mình.'
    : activeDestination.heroSubtitle

  return (
    <section
      id="top"
      className="bm-editorial-hero bm-hero-3d-stage"
      aria-label="Khám phá vùng cao"
      onPointerMove={handlePointerMove}
      onPointerLeave={(e) => setDepth(e.currentTarget, 0, 0)}
    >
      {/* the 3D canvas follows the mouse itself; CSS scaling would soften it */}
      <div
        className={view === '3d' ? 'bm-editorial-scenes' : 'bm-editorial-scenes bm-hero-layer bm-hero-layer-bg'}
        data-view={view}
        aria-hidden="true"
      >
        {destinations.map((destination) => {
          const active = destination.id === activeDestination.id
          return (
            <img
              key={destination.id}
              src={destination.id === 'taxua' ? '/images/taxua-dawn.webp' : destination.heroImage}
              width={1536}
              height={1024}
              alt=""
              loading={active ? 'eager' : 'lazy'}
              fetchPriority={active ? 'high' : 'low'}
              data-active={active}
              data-destination={destination.id}
              style={{ '--bm-landscape-position': landscapes[destination.id].position } as CSSProperties}
            />
          )
        })}
        {view === '3d' && (
          <Suspense fallback={null}>
            <Cloud3DScene
              playing={cloudsPlaying}
              seed={destinations.findIndex((d) => d.id === activeDestination.id) * 17.3}
              onUnavailable={() => setView('unsupported')}
            />
          </Suspense>
        )}
      </div>

      {view !== '3d' && (['far', 'mid', 'near'] as const).map((depth) => (
        <div key={depth} className={`bm-hero-layer bm-hero-layer-${depth} pointer-events-none absolute inset-0`}>
          <DriftingCloudsLayer playing={cloudsPlaying} depthFilter={depth} />
        </div>
      ))}

      <div className="bm-editorial-hero-inner bm-editorial-width bm-hero-layer bm-hero-layer-copy">
        <div className="bm-editorial-main">
          <div className="bm-editorial-copy" key={activeDestination.id}>
            <p className="bm-editorial-location">
              <MapPin size={15} aria-hidden="true" />
              {activeDestination.name} <span aria-hidden="true">/</span> {activeDestination.province}
            </p>
            <h1 className="bm-editorial-title">
              <span>{landscape.title}</span>
              <em>{landscape.accent}</em>
            </h1>
            <p className="bm-editorial-summary">{summary}</p>
            <div className="bm-editorial-actions">
              <a href="#lich-trinh" className="bm-editorial-cta">
                {lang === 'vi' ? 'Lên lịch chuyến đi' : 'Plan your trip'}
                <ArrowDownRight size={18} aria-hidden="true" />
              </a>
              <button type="button" onClick={onOpenCloudMap} className="bm-editorial-cta bm-editorial-cta-ghost">
                {lang === 'vi' ? 'Bản đồ mây' : 'Cloud map'}
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCloudsPlaying((v) => !v)}
                className="bm-editorial-cta bm-editorial-cta-ghost motion-reduce:hidden"
              >
                {cloudsPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                {cloudsPlaying
                  ? lang === 'vi' ? 'Dừng mây' : 'Pause clouds'
                  : lang === 'vi' ? 'Cho mây bay' : 'Play clouds'}
              </button>
              {view !== 'unsupported' && (
                <button
                  type="button"
                  onClick={() => setView(view === '3d' ? 'photo' : '3d')}
                  className="bm-editorial-cta bm-editorial-cta-ghost"
                >
                  {view === '3d' ? <Image size={16} aria-hidden="true" /> : <Box size={16} aria-hidden="true" />}
                  {view === '3d'
                    ? lang === 'vi' ? 'Ảnh thật' : 'Photo'
                    : lang === 'vi' ? 'Cảnh 3D' : '3D view'}
                </button>
              )}
            </div>
          </div>

          <button type="button" onClick={onOpenWeather} className="bm-editorial-weather">
            <span className="bm-editorial-weather-icon"><CloudSun size={24} aria-hidden="true" /></span>
            <span>
              <span className="bm-editorial-weather-label">{lang === 'vi' ? 'Mô phỏng biển mây' : 'Cloud simulation'}</span>
              <strong>{activeDestination.currentTemp}°C <span aria-hidden="true">·</span> {activeDestination.cloudIndex}% mây</strong>
            </span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="bm-editorial-destinations" role="group" aria-label="Chọn điểm đến">
          {destinations.map((destination) => (
            <button
              key={destination.id}
              type="button"
              className="bm-editorial-destination"
              aria-pressed={destination.id === activeDestination.id}
              onClick={() => onSelectDestination(destination.id)}
            >
              <img src={destination.heroImage} alt="" width={64} height={48} />
              <span>
                <strong>{destination.name}</strong>
                <span>{destination.province}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
