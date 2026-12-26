import { useRef, useState } from 'react'
import { Check, CheckCircle2, Copy, MapPin, ShieldCheck, Star } from 'lucide-react'
import {
  PICKUP_FARES,
  formatVnd,
} from '../data/travelData'
import { api } from '../data/api'
import { addDays, bookingPrice, countNights, normalizePhone, todayInVietnam, type BookingListing, type PublicBooking } from '../data/booking'
import { ModalDialog } from './ModalDialog'

interface BookingModalProps {
  listing: BookingListing
  onClose: () => void
  defaultPickupCity: string
  defaultCheckIn: string
  defaultCheckOut: string
  defaultGuests: number
  onBookingCreated: () => void
  onViewOrder: (code: string, phone: string) => void
}

export function BookingModal({
  listing,
  onClose,
  defaultPickupCity,
  defaultCheckIn,
  defaultCheckOut,
  defaultGuests,
  onBookingCreated,
  onViewOrder,
}: BookingModalProps) {
  const offer = listing.offer ?? { kind: 'listing' as const, id: listing.id }
  const lockedGuests = offer.kind === 'cabin' ? offer.pods.length : offer.kind === 'plan' ? offer.guests : null
  const lockedCity = offer.kind === 'cabin' || offer.kind === 'cabin-combo' ? offer.city
    : offer.kind === 'plan' ? offer.pickupCity : null
  const [activePhotoIdx, setActivePhotoIdx] = useState(0)
  const [selectedPkgId, setSelectedPkgId] = useState(listing?.packages[0]?.id ?? '')
  const [pickupCity, setPickupCity] = useState(lockedCity ?? defaultPickupCity)
  const [checkIn, setCheckIn] = useState(defaultCheckIn)
  const [checkOut, setCheckOut] = useState(defaultCheckOut)
  const [guests, setGuests] = useState(lockedGuests ?? defaultGuests)
  const [addMotorbike, setAddMotorbike] = useState(false)
  const [addCabinBus, setAddCabinBus] = useState(listing?.category === 'combo')
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})
  const [confirmed, setConfirmed] = useState<PublicBooking | null>(null)
  const [busy, setBusy] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const request = useRef<{ body: string; id: string } | null>(null)
  const submitting = useRef(false)
  const [copyStatus, setCopyStatus] = useState('')

  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)

  const activePackage = listing.packages.find((item) => item.id === selectedPkgId) ?? listing.packages[0]
  const fixedNights = offer.kind === 'bike' ? offer.days : offer.kind === 'plan' ? offer.days - 1
    : offer.kind === 'cabin-combo' || (offer.kind === 'cabin' && activePackage?.id === 'pod-combo') ? 1 : null
  const departure = checkIn || todayInVietnam()
  const effectiveCheckOut = fixedNights ? addDays(departure, fixedNights) : checkOut
  const nights = countNights(checkIn, effectiveCheckOut)
  const pricing = bookingPrice(listing, activePackage?.price ?? 0, Math.max(1, nights || 1),
    guests, pickupCity, addCabinBus, addMotorbike)


  const validateField = (field: 'name' | 'phone', val: string) => {
    if (field === 'name') {
      return val.trim().length < 2 ? 'Vui lòng nhập họ tên đầy đủ (tối thiểu 2 ký tự).' : undefined
    }
    return normalizePhone(val)
      ? undefined
      : 'Số điện thoại Việt Nam chưa hợp lệ (vd: 0987654321).'
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting.current) return
    const nameErr = validateField('name', customerName)
    const phoneErr = validateField('phone', phone)
    setErrors({ name: nameErr, phone: phoneErr })
    setSubmitError('')
    if (nameErr || phoneErr) {
      if (nameErr) nameRef.current?.focus()
      else phoneRef.current?.focus()
      return
    }
    if (checkIn < todayInVietnam() || !(nights >= 1 && nights <= 30)) {
      setSubmitError('Chọn ngày đi hợp lệ và ngày về sau ngày đi, tối đa 30 đêm.')
      return
    }
    if (!activePackage) {
      setSubmitError('Không có gói dịch vụ để đặt.')
      return
    }
    const data = { offer, packageId: activePackage.id, pickupCity, checkIn, checkOut: effectiveCheckOut,
      guests, addMotorbike, addCabinBus, customerName: customerName.trim(), phone: normalizePhone(phone),
      note: note.trim(), quotedTotal: pricing.total }
    const body = JSON.stringify(data)
    if (request.current?.body !== body) request.current = { body, id: crypto.randomUUID() }
    submitting.current = true
    setBusy(true)
    try {
      setConfirmed(await api.book({ ...data, requestId: request.current.id }))
      onBookingCreated()
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Chưa gửi được yêu cầu. Vui lòng thử lại.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return (
    <ModalDialog
      open={Boolean(listing)}
      onClose={onClose}
      title={confirmed ? 'Đã tiếp nhận yêu cầu đặt chỗ' : listing.title}
      subtitle={confirmed ? `Mã đơn đặt: ${confirmed.code}` : `${listing.location} · ${listing.coordinates}`}
      headerBadge={confirmed ? 'XÁC NHẬN ĐƠN ĐẶT' : listing.categoryLabel.toUpperCase()}
      size="lg"
    >
      {confirmed ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-forest-200 bg-forest-50 p-5 text-forest-900">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-forest-700" aria-hidden="true" />
              <div>
                <h2 className="text-lg font-extrabold text-forest-900">
                  BảnMây đã tiếp nhận yêu cầu giữ chỗ của {customerName}
                </h2>
                <p className="mt-1 text-sm text-forest-800/90">
                  Nhân viên bản địa sẽ kiểm tra phòng thực tế và gọi xác nhận qua số{' '}
                  <strong className="tabular-nums">{phone}</strong>. Bạn có thể dùng mã bên dưới để theo dõi trạng thái.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3.5 shadow-xs">
              <div>
                <div className="text-[11px] font-semibold text-ink-muted uppercase">
                  Mã tra cứu đơn hàng
                </div>
                <div className="tabular-nums break-all font-mono text-lg font-semibold text-forest-800">
                  {confirmed.code}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(confirmed.code)
                    setCopyStatus('Đã sao chép mã')
                  } catch {
                    setCopyStatus('Hãy sao chép mã hiển thị bên cạnh.')
                  }
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-forest-900/15 bg-cloud px-4 text-xs font-bold text-ink hover:bg-forest-50"
              >
                {copyStatus === 'Đã sao chép mã' ? <Check className="h-4 w-4 text-forest-700" /> : <Copy className="h-4 w-4" />}
                <span>Sao chép mã</span>
              </button>
              {copyStatus && <p role="status" className="w-full text-xs text-ink-muted">{copyStatus}</p>}
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-forest-900/10 bg-parchment p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink-muted">Dịch vụ / Gói đã chọn</dt>
              <dd className="font-bold text-ink">{confirmed.packageName}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Điểm đến &amp; Xuất phát</dt>
              <dd className="font-bold text-ink">
                {confirmed.destinationName} (từ {confirmed.pickupCity})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Thời gian &amp; Số khách</dt>
              <dd className="tabular-nums font-bold text-ink">
                {confirmed.checkIn} → {confirmed.checkOut} · {confirmed.guests} khách
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Tổng tạm tính minh bạch</dt>
              <dd className="tabular-nums font-mono text-lg font-semibold text-sunset-600">
                {formatVnd(confirmed.totalPrice)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-full border border-forest-900/15 px-5 text-sm font-bold text-ink hover:bg-cloud"
            >
              Tiếp tục khám phá
            </button>
            <button
              type="button"
              onClick={() => {
                const code = confirmed.code
                onClose()
                onViewOrder(code, normalizePhone(phone))
              }}
              className="min-h-[44px] rounded-full bg-forest-800 px-6 text-sm font-bold text-white hover:bg-forest-700"
            >
              Mở trang tra cứu đơn
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr]">
          {/* Left: Gallery & Info */}
          <div>
            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-forest-100">
              <img
                src={listing.gallery[activePhotoIdx] ?? listing.image}
                alt={listing.title}
                fetchPriority="low"
                width={720}
                height={450}
                className="h-full w-full object-cover"
              />
            </div>

            {listing.gallery.length > 1 && (
              <div className="mt-2.5 flex gap-2">
                {listing.gallery.map((photo, idx) => (
                  <button
                    key={photo}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    aria-label={`Xem ảnh ${idx + 1}`}
                    className={`h-16 w-24 overflow-hidden rounded-xl border-2 transition-colors ${
                      idx === activePhotoIdx
                        ? 'border-forest-700'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo}
                      alt=""
                      fetchPriority="low"
                      width={120}
                      height={80}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-forest-800">
                <Star className="h-3.5 w-3.5 fill-sunset-500 text-sunset-500" aria-hidden="true" />
                {listing.reviewCount ? `${listing.rating.toFixed(1)} (${listing.reviewCount} đánh giá)` : 'Chưa có đánh giá'}
              </span>
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
                {listing.location}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {listing.fullDescription}
            </p>

            {/* Amenities */}
            <div className="mt-4">
              <h2 className="text-xs font-bold tracking-wide text-ink uppercase">
                Tiện nghi &amp; quyền lợi đi kèm
              </h2>
              <ul className="mt-2 grid grid-cols-2 gap-2 text-xs text-ink">
                {listing.amenities.map((am) => (
                  <li key={am} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 shrink-0 text-forest-600" aria-hidden="true" />
                    <span>{am}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Package Selection */}
            <fieldset className="mt-5">
              <legend className="text-xs font-bold tracking-wide text-ink uppercase">
                Chọn hạng phòng / gói dịch vụ
              </legend>
              <div className="mt-2 space-y-2">
                {listing.packages.map((pkg) => {
                  const selected = pkg.id === activePackage?.id
                  return (
                    <label
                      key={pkg.id}
                      className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3 transition-colors ${
                        selected
                          ? 'border-forest-700 bg-forest-50/80'
                          : 'border-forest-900/12 bg-white hover:bg-cloud'
                      }`}
                    >
                      <span className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="package"
                          value={pkg.id}
                          checked={selected}
                          onChange={() => setSelectedPkgId(pkg.id)}
                          className="mt-0.5 h-4 w-4"
                        />
                        <span>
                          <span className="block text-sm font-bold text-ink">{pkg.name}</span>
                          <span className="block text-xs text-ink-muted">{pkg.detail}</span>
                        </span>
                      </span>
                      <span className="tabular-nums shrink-0 font-mono text-sm font-extrabold text-forest-700">
                        {formatVnd(pkg.price)}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          </div>

          {/* Right: Validated Booking Form & Live Pricing */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            <div className="rounded-2xl border border-forest-900/10 bg-cloud/70 p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bk-in" className="block text-xs font-semibold text-ink-muted">
                    Ngày đi
                  </label>
                  <input
                    id="bk-in"
                    type="date"
                    required min={todayInVietnam()}
                    value={checkIn}
                    onChange={(e) => {
                      const next = e.target.value
                      setCheckIn(next)
                      if (next && next >= checkOut) setCheckOut(addDays(next, 1))
                    }}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label htmlFor="bk-out" className="block text-xs font-semibold text-ink-muted">
                    Ngày về
                  </label>
                  <input
                    id="bk-out"
                    type="date"
                    required min={addDays(departure, 1)} disabled={fixedNights !== null}
                    value={effectiveCheckOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bk-guests" className="block text-xs font-semibold text-ink-muted">
                    Số khách
                  </label>
                  <select
                    id="bk-guests"
                    disabled={lockedGuests !== null}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} khách
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bk-city" className="block text-xs font-semibold text-ink-muted">
                    Điểm xuất phát
                  </label>
                  <select
                    id="bk-city"
                    disabled={lockedCity !== null}
                    value={pickupCity}
                    onChange={(e) => setPickupCity(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold"
                  >
                    {PICKUP_FARES.map((f) => (
                      <option key={f.city} value={f.city}>
                        {f.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional Bundle Add-ons (-5% combo perk) */}
              <div className="mt-3 space-y-2 border-t border-forest-900/8 pt-3 text-xs">
                {listing.category !== 'combo' && (
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      <input
                        type="checkbox"
                        checked={addCabinBus}
                        onChange={(e) => setAddCabinBus(e.target.checked)}
                        className="h-4 w-4 rounded"
                      />
                      <span>Kèm vé xe cabin khứ hồi (giảm thêm 5% tổng đơn)</span>
                    </span>
                  </label>
                )}
                {listing.category !== 'motorbike' && offer.kind !== 'plan' && (
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      <input
                        type="checkbox"
                        checked={addMotorbike}
                        onChange={(e) => setAddMotorbike(e.target.checked)}
                        className="h-4 w-4 rounded"
                      />
                      <span>Kèm thuê xe máy giao tận nơi (180k/ngày)</span>
                    </span>
                  </label>
                )}
              </div>
            </div>

            {/* Customer Contact Inputs */}
            <div>
              <label htmlFor="bk-name" className="block text-xs font-semibold text-ink">
                Họ và tên <span aria-hidden="true" className="text-sunset-600">*</span>
              </label>
              <input
                ref={nameRef}
                id="bk-name"
                name="customerName"
                maxLength={100}
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                required
                value={customerName}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'bk-name-err' : undefined}
                onChange={(e) => {
                  setCustomerName(e.target.value)
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
                }}
                onBlur={() =>
                  setErrors((prev) => ({
                    ...prev,
                    name: validateField('name', customerName),
                  }))
                }
                placeholder="Nguyễn Minh Anh"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-forest-900/18 bg-white px-3.5 text-sm"
              />
              {errors.name && (
                <p id="bk-name-err" role="alert" className="mt-1 text-xs font-semibold text-sunset-700">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="bk-phone" className="block text-xs font-semibold text-ink">
                Số điện thoại / Zalo <span aria-hidden="true" className="text-sunset-600">*</span>
              </label>
              <input
                ref={phoneRef}
                id="bk-phone"
                name="phone"
                maxLength={25}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                enterKeyHint="next"
                required
                value={phone}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'bk-phone-err' : 'bk-phone-hint'}
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }))
                }}
                onBlur={() =>
                  setErrors((prev) => ({
                    ...prev,
                    phone: validateField('phone', phone),
                  }))
                }
                placeholder="0987 654 321"
                className="tabular-nums mt-1 min-h-[48px] w-full rounded-xl border border-forest-900/18 bg-white px-3.5 text-sm"
              />
              {errors.phone ? (
                <p id="bk-phone-err" role="alert" className="mt-1 text-xs font-semibold text-sunset-700">
                  {errors.phone}
                </p>
              ) : (
                <p id="bk-phone-hint" className="mt-1 text-[11px] text-ink-muted">
                  Dùng để gửi xác nhận phòng trống và tra cứu đơn hàng.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="bk-note" className="block text-xs font-semibold text-ink">
                Ghi chú yêu cầu (tuỳ chọn)
              </label>
              <textarea
                id="bk-note"
                maxLength={1000}
                name="note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: muốn phòng tầng cao, cabin tầng 1, đặt thêm nồi lẩu gà đen..."
                className="mt-1 w-full rounded-xl border border-forest-900/18 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Transparent Price Breakdown */}
            <div className="rounded-2xl bg-parchment p-4 text-xs">
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-ink-muted">
                    Gói chính ({listing.category === 'homestay' ? `${nights} đêm` : `${guests} suất`})
                  </span>
                  <span className="tabular-nums font-mono font-bold text-ink">
                    {formatVnd(pricing.base)}
                  </span>
                </div>
                {pricing.cabin > 0 && (
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Xe cabin khứ hồi ({pickupCity})</span>
                    <span className="tabular-nums font-mono font-bold text-ink">
                      {formatVnd(pricing.cabin)}
                    </span>
                  </div>
                )}
                {pricing.bike > 0 && (
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Thuê xe máy giao tận nơi</span>
                    <span className="tabular-nums font-mono font-bold text-ink">
                      {formatVnd(pricing.bike)}
                    </span>
                  </div>
                )}
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-forest-700">
                    <span className="font-semibold">Ưu đãi gộp dịch vụ (-5%)</span>
                    <span className="tabular-nums font-mono font-bold">
                      -{formatVnd(pricing.discount)}
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-forest-900/12 pt-2.5">
                <span className="text-sm font-semibold text-ink">Tổng tạm tính</span>
                <span className="tabular-nums break-all font-mono text-lg font-semibold text-forest-800">
                  {formatVnd(pricing.total)}
                </span>
              </div>
            </div>

            <p className="text-xs text-ink-muted">
              Thông tin liên hệ được dùng để xử lý yêu cầu. Xem <a className="underline" href="/quyen-rieng-tu" target="_blank" rel="noopener">chính sách quyền riêng tư</a>.
            </p>
            {submitError && <p role="alert" className="text-sm font-semibold text-rose-800">{submitError}</p>}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-sunset-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-sunset-600"
            >
              {busy ? 'Đang lưu yêu cầu…' : `Gửi yêu cầu giữ chỗ · ${formatVnd(pricing.total)}`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
              <span>Chưa cần thanh toán ngay · Xác nhận còn chỗ rồi mới cọc</span>
            </p>
          </form>
        </div>
      )}
    </ModalDialog>
  )
}
