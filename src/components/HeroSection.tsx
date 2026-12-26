import type { CSSProperties } from 'react'
import { ArrowDownRight, ArrowUpRight, CloudSun, MapPin } from 'lucide-react'
import type { DestinationId, DestinationInfo } from '../data/travelData'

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
  const landscape = landscapes[activeDestination.id]
  const summary = activeDestination.id === 'taxua'
    ? 'Lên Tà Xùa bằng xe cabin đêm, thức dậy giữa biển mây và tự chọn những điểm dừng cho chuyến đi của mình.'
    : activeDestination.heroSubtitle

  return (
    <section id="top" className="bm-editorial-hero" aria-label="Khám phá vùng cao">
      <div className="bm-editorial-scenes" aria-hidden="true">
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
      </div>

      <div className="bm-editorial-hero-inner bm-editorial-width">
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
