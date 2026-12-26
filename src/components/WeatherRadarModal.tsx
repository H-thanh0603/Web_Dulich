import { useState } from 'react'
import { Cloud, CloudSun, Droplets, MapPin, Sunrise, Sunset, Wind } from 'lucide-react'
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
        tone: 'border border-sunset-400/40 bg-sunset-500 text-white',
      }
    if (pct >= 80)
      return {
        label: 'Khả năng mây rất cao',
        tone: 'border border-forest-300/35 bg-forest-800 text-forest-100',
      }
    return {
      label: 'Mây nhẹ · Nắng đẹp',
      tone: 'border border-sunrise/35 bg-sunrise/15 text-sunrise',
    }
  }

  const grade = getCloudGrade(activeDay.cloudChance)

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Mô phỏng thời tiết và biển mây tại ${dest.name}`}
      subtitle={`Dữ liệu mô phỏng · ${dest.province} · ${dest.coords}`}
      size="lg"
      variant="glass"
    >
      {/* Destination Selector */}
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
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-surface font-semibold text-ink'
                  : 'border border-white/15 bg-white/6 text-white/85 hover:bg-white/12 hover:text-white'
              }`}
            >
              {d.name} · <span className="tabular-nums font-mono">{d.currentTemp}°C</span>
            </button>
          )
        })}
      </div>

      {/* Mountain Vista Backdrop + Telemetry Deck */}
      <div className="relative overflow-hidden rounded-2xl border border-white/15">
        <img
          src={dest.heroImage}
          alt={`Biển mây ${dest.name}`}
          width={1200}
          height={640}
          className="absolute inset-0 h-full w-full object-cover opacity-45 transition-all duration-500"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#121916]/85 via-[#141c18]/70 to-[#111714]/88"
        />

        <div className="relative z-10 p-4 text-white sm:p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[11px] font-medium text-white">
                  {activeDay.dayLabel} ({activeDay.dateLabel})
                </span>
                <span className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${grade.tone}`}>
                  {grade.label}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="tabular-nums text-4xl font-extrabold tracking-tight text-white">
                  {activeDay.tempMin}° – {activeDay.tempMax}°C
                </span>
                <span className="text-sm font-medium text-white/80">{activeDay.condition}</span>
              </div>
            </div>

            {/* Cloud Probability Readout */}
            <div className="rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-right">
              <div className="text-xs font-medium text-white/75">
                Xác suất biển mây
              </div>
              <div className="tabular-nums mt-0.5 font-mono text-3xl font-semibold text-sunrise">
                {activeDay.cloudChance}%
              </div>
            </div>
          </div>

          {/* 4 Telemetry Tiles */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/70">
                <Sunrise className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                <span>Bình minh</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-semibold text-white">
                {activeDay.sunrise}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/70">
                <Sunset className="h-3.5 w-3.5 text-sunset-300" aria-hidden="true" />
                <span>Hoàng hôn</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-semibold text-white">
                {activeDay.sunset}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/70">
                <Droplets className="h-3.5 w-3.5 text-forest-200" aria-hidden="true" />
                <span>Độ ẩm sáng</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-semibold text-white">
                {activeDay.humidity}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/70">
                <Wind className="h-3.5 w-3.5 text-white/80" aria-hidden="true" />
                <span>Tốc độ gió</span>
              </div>
              <div className="tabular-nums mt-1 font-mono text-base font-semibold text-white">
                {activeDay.windKmh} km/h
              </div>
            </div>
          </div>

          {/* Cloud Tip Banner */}
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-white/12 bg-black/35 p-3.5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-white/90">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sunrise" aria-hidden="true" />
              <div>
                <strong className="font-semibold text-sunrise">Gợi ý săn mây:</strong> {activeDay.tip}{' '}
                <span className="text-white/75">Điểm đẹp nhất: {dest.bestSpotToday}.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Cloud-Hunting Bar Selector */}
      <div className="mt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-sans text-sm font-semibold text-white">
            Biểu đồ xác suất biển mây mô phỏng
          </h2>
          <span className="text-xs text-white/65">Bấm từng ngày để xem chi tiết</span>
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
                className={`flex flex-col items-center rounded-xl p-2.5 text-center transition-colors ${
                  selected
                    ? 'border border-sunrise/60 bg-white/14 text-white'
                    : 'border border-white/10 bg-white/4 text-white/80 hover:border-white/25 hover:bg-white/8'
                }`}
              >
                <span className="text-[11px] font-semibold text-white">{day.dayLabel}</span>
                <span className="tabular-nums text-[10px] text-white/60">{day.dateLabel}</span>

                {/* Vertical Cloud Bar */}
                <div className="mt-2 flex h-16 w-4 items-end overflow-hidden rounded-full border border-white/12 bg-black/30 p-0.5">
                  <div
                    style={{ height: `${day.cloudChance}%` }}
                    className={`w-full rounded-full transition-all duration-300 ${
                      day.cloudChance >= 90
                        ? 'bg-sunset-500'
                        : day.cloudChance >= 80
                          ? 'bg-sunrise'
                          : 'bg-forest-300'
                    }`}
                  />
                </div>

                <span
                  className={`tabular-nums mt-2 font-mono text-[11px] font-semibold ${
                    selected ? 'text-sunrise' : 'text-white'
                  }`}
                >
                  {day.cloudChance}%
                </span>
                <span className="mt-1" aria-hidden="true">
                  {day.cloudChance >= 85 ? (
                    <Cloud className="h-3.5 w-3.5 text-white/85" />
                  ) : (
                    <CloudSun className="h-3.5 w-3.5 text-sunrise" />
                  )}
                </span>
                <span className="tabular-nums mt-0.5 text-[10px] text-white/65">
                  {day.tempMin}°/{day.tempMax}°
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-3.5">
        <p className="text-xs text-white/70">
          Biển mây hình thành tốt nhất khi độ ẩm trên 80%, nhiệt độ đêm dưới 13°C và gió nhẹ dưới 12 km/h.
        </p>
        <button
          type="button"
          onClick={() => {
            onClose()
            onOpenPlanner()
          }}
          className="inline-flex min-h-[42px] items-center rounded-xl bg-sunset-500 px-5 text-xs font-semibold text-white transition-colors hover:bg-sunset-600"
        >
          Lập lịch trình cho ngày đẹp này
        </button>
      </div>
    </ModalDialog>
  )
}
