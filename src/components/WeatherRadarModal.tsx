import { useState } from 'react'
import { Cloud, CloudSun, Droplets, MapPin, Sparkles, Sunrise, Sunset, Wind } from 'lucide-react'
import { DESTINATIONS, type DestinationId, type DestinationInfo } from '../data/travelData'
import { ModalDialog } from './ModalDialog'

interface WeatherRadarModalProps {
  open: boolean
  onClose: () => void
  destinations?: DestinationInfo[]
  initialDestinationId: DestinationId
  onSelectDestination: (id: DestinationId) => void
  onOpenPlanner: () => void
}

export function WeatherRadarModal({
  open,
  onClose,
  destinations = DESTINATIONS,
  initialDestinationId,
  onSelectDestination,
  onOpenPlanner,
}: WeatherRadarModalProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0)
  const dest =
    destinations.find((d) => d.id === initialDestinationId) ?? destinations[0]
  const activeDay = dest.forecast[selectedDayIdx] ?? dest.forecast[0]

  const getCloudGrade = (pct: number) => {
    if (pct >= 90)
      return {
        label: 'Cực phẩm săn mây',
        tone: 'border border-sunset-400/50 bg-sunset-500/85 text-white',
      }
    if (pct >= 80)
      return {
        label: 'Khả năng mây rất cao',
        tone: 'border border-emerald-300/35 bg-emerald-400/20 text-emerald-100',
      }
    return {
      label: 'Mây nhẹ · Nắng đẹp',
      tone: 'border border-sunrise/40 bg-sunrise/20 text-sunrise',
    }
  }

  const grade = getCloudGrade(activeDay.cloudChance)

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Dự báo thời tiết & Biển mây ${dest.name}`}
      subtitle={`${dest.province} · ${dest.coords}`}
      headerBadge="RADAR SĂN MÂY 7 NGÀY"
      size="lg"
      variant="glass"
    >
      {/* Liquid Glass Destination Selector Pills */}
      <div className="mb-3.5 flex flex-wrap gap-2">
        {destinations.map((d) => {
          const active = d.id === dest.id
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                onSelectDestination(d.id)
                setSelectedDayIdx(0)
              }}
              aria-pressed={active}
              className={`bm-spring-btn min-h-[38px] rounded-full px-4 text-xs font-bold transition-all ${
                active
                  ? 'bg-white text-forest-900 shadow-[0_6px_18px_rgba(255,255,255,0.22)]'
                  : 'bm-glass-pill text-white/90 hover:bg-white/22 hover:text-white'
              }`}
            >
              {d.name} · <span className="tabular-nums">{d.currentTemp}°C</span>
            </button>
          )
        })}
      </div>

      {/* Real Mountain Vista Backdrop + Liquid Glass Telemetry Deck */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/28 shadow-[0_18px_48px_rgba(4,16,11,0.45)]">
        <img
          src={dest.heroImage}
          alt={`Biển mây ${dest.name}`}
          width={1200}
          height={640}
          className="absolute inset-0 h-full w-full object-cover opacity-55 transition-all duration-500"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-forest-night/78 via-forest-900/58 to-forest-night/82"
        />

        <div className="bm-liquid-sheen relative z-10 p-4 text-white sm:p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bm-glass-pill rounded-full px-3 py-1 font-mono text-[11px] font-bold text-white">
                  {activeDay.dayLabel} ({activeDay.dateLabel})
                </span>
                <span className={`rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-md ${grade.tone}`}>
                  {grade.label}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="tabular-nums text-4xl font-black tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.35)]">
                  {activeDay.tempMin}° – {activeDay.tempMax}°C
                </span>
                <span className="text-sm font-semibold text-forest-100">{activeDay.condition}</span>
              </div>
            </div>

            {/* Frosted Cloud Probability Gauge */}
            <div className="bm-glass-pill bm-liquid-sheen rounded-2xl px-5 py-3.5 text-right">
              <div className="flex items-center justify-end gap-1.5 text-[10.5px] font-bold tracking-wider text-forest-100 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                <span>Xác suất biển mây</span>
              </div>
              <div className="tabular-nums mt-0.5 font-mono text-3xl font-black text-sunrise drop-shadow-[0_2px_10px_rgba(248,198,99,0.35)]">
                {activeDay.cloudChance}%
              </div>
            </div>
          </div>

          {/* 4 Liquid Glass Telemetry Tiles */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="bm-glass-dark rounded-2xl p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-forest-100/85">
                <Sunrise className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                <span>Bình minh</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-extrabold text-white">
                {activeDay.sunrise}
              </div>
            </div>
            <div className="bm-glass-dark rounded-2xl p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-forest-100/85">
                <Sunset className="h-3.5 w-3.5 text-sunset-400" aria-hidden="true" />
                <span>Hoàng hôn</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-extrabold text-white">
                {activeDay.sunset}
              </div>
            </div>
            <div className="bm-glass-dark rounded-2xl p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-forest-100/85">
                <Droplets className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>Độ ẩm sáng</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-extrabold text-white">
                {activeDay.humidity}%
              </div>
            </div>
            <div className="bm-glass-dark rounded-2xl p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-forest-100/85">
                <Wind className="h-3.5 w-3.5 text-sky-200" aria-hidden="true" />
                <span>Tốc độ gió</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-extrabold text-white">
                {activeDay.windKmh} km/h
              </div>
            </div>
          </div>

          {/* Frosted Amber Cloud Tip Banner */}
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-sunrise/35 bg-sunrise/12 p-3.5 backdrop-blur-md sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-white/95">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sunrise" aria-hidden="true" />
              <div>
                <strong className="text-sunrise">Gợi ý săn mây:</strong> {activeDay.tip}{' '}
                <span className="text-forest-100/90">Điểm đẹp nhất: {dest.bestSpotToday}.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Liquid Glass Cloud-Hunting Bar Selector */}
      <div className="mt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-white">
            Biểu đồ xác suất biển mây 7 ngày tới
          </h2>
          <span className="text-xs text-forest-100/75">Bấm từng ngày để xem chi tiết</span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {dest.forecast.map((day, idx) => {
            const selected = idx === selectedDayIdx
            return (
              <button
                key={day.dateLabel}
                type="button"
                onClick={() => setSelectedDayIdx(idx)}
                aria-pressed={selected}
                className={`bm-spring-btn flex flex-col items-center rounded-2xl p-2.5 text-center transition-all ${
                  selected
                    ? 'bm-glass-pill border-sunrise/75 bg-white/22 text-white shadow-[0_8px_24px_rgba(248,198,99,0.22)]'
                    : 'border border-white/14 bg-white/6 text-white/85 backdrop-blur-md hover:border-white/28 hover:bg-white/12'
                }`}
              >
                <span className="text-[11px] font-bold text-white">{day.dayLabel}</span>
                <span className="tabular-nums text-[10px] text-forest-100/70">{day.dateLabel}</span>

                {/* Vertical Liquid Cloud Bar */}
                <div className="mt-2 flex h-16 w-4.5 items-end overflow-hidden rounded-full border border-white/15 bg-black/25 p-0.5">
                  <div
                    style={{ height: `${day.cloudChance}%` }}
                    className={`w-full rounded-full transition-all duration-300 ${
                      day.cloudChance >= 90
                        ? 'bg-gradient-to-t from-sunset-600 to-sunrise'
                        : day.cloudChance >= 80
                          ? 'bg-gradient-to-t from-emerald-500 to-emerald-200'
                          : 'bg-gradient-to-t from-sky-400 to-white/85'
                    }`}
                  />
                </div>

                <span
                  className={`tabular-nums mt-2 font-mono text-[11px] font-extrabold ${
                    selected ? 'text-sunrise' : 'text-white'
                  }`}
                >
                  {day.cloudChance}%
                </span>
                <span className="mt-1" aria-hidden="true">
                  {day.cloudChance >= 85 ? (
                    <Cloud className="h-3.5 w-3.5 text-white/90" />
                  ) : (
                    <CloudSun className="h-3.5 w-3.5 text-sunrise" />
                  )}
                </span>
                <span className="tabular-nums mt-0.5 text-[10px] font-semibold text-forest-100/75">
                  {day.tempMin}°/{day.tempMax}°
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Glass Footer CTA */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3.5">
        <p className="text-xs text-forest-100/80">
          Biển mây hình thành tốt nhất khi độ ẩm trên 80%, nhiệt độ đêm dưới 13°C và gió nhẹ dưới 12 km/h.
        </p>
        <button
          type="button"
          onClick={() => {
            onClose()
            onOpenPlanner()
          }}
          className="bm-cta-sheen bm-spring-btn inline-flex min-h-[42px] items-center rounded-full bg-sunset-500 px-5 text-xs font-extrabold text-white shadow-[0_8px_22px_rgba(249,115,22,0.38)] hover:bg-sunset-600"
        >
          Lập lịch trình cho ngày đẹp này
        </button>
      </div>
    </ModalDialog>
  )
}
