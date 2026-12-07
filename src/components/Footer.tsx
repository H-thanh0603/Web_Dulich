import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import type { AppRoute } from './Navbar'

interface FooterProps {
  onOpenWeather: () => void
  onOpenLookup: () => void
  onOpenGuarantee: () => void
  onNavigate: (route: AppRoute) => void
}

export function Footer({
  onOpenWeather,
  onOpenLookup,
  onOpenGuarantee,
  onNavigate,
}: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#0d2b1f] text-forest-100">
      <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:px-10">
        {/* Compact Single-Row Responsive Footer */}
        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[1.3fr_1fr_1fr_auto]">
          {/* Brand + Compact Contact */}
          <div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2 text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-forest-800 text-[11px] font-extrabold text-white">
                BM
              </span>
              <span className="text-base font-extrabold tracking-tight text-white">
                BảnMây <span className="text-sunset-400">Travel</span>
              </span>
            </button>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-forest-200/80">
              Xe cabin đêm, homestay view biển mây, thuê xe máy &amp; lịch trình săn mây Tà Xùa · Y Tý · Mù Cang Chải · Hà Giang.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-forest-200/85">
              <a href="tel:0357452952" className="tabular-nums inline-flex min-h-[28px] items-center gap-1 py-0.5 hover:text-white">
                <Phone className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                0357 452 952
              </a>
              <a href="mailto:lienhe@banmaytravel.vn" className="inline-flex min-h-[28px] items-center gap-1 py-0.5 hover:text-white">
                <Mail className="h-3.5 w-3.5 text-sunrise" aria-hidden="true" />
                lienhe@banmaytravel.vn
              </a>
            </div>
          </div>

          {/* Compact Nav Column 1 */}
          <div>
            <div className="text-xs font-bold tracking-wider text-white uppercase">Khám phá</div>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-forest-200/85">
              <li>
                <button type="button" onClick={() => onNavigate('/xe-cabin')} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Xe cabin đêm
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/homestay')} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Homestay mây
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/thue-xe-may')} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Thuê xe máy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/ban-do-may')} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Bản đồ mây
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/cam-nang')} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Cẩm nang
                </button>
              </li>
            </ul>
          </div>

          {/* Compact Nav Column 2 */}
          <div>
            <div className="text-xs font-bold tracking-wider text-white uppercase">Tiện ích</div>
            <ul className="mt-2 space-y-0.5 text-xs text-forest-200/85">
              <li>
                <button type="button" onClick={onOpenWeather} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Dự báo biển mây 7 ngày
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenLookup} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Tra cứu đơn đặt (BM-...)
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenGuarantee} className="inline-flex min-h-[28px] items-center py-0.5 hover:text-white">
                  Cam kết giá &amp; hoàn hủy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="inline-flex min-h-[28px] items-center py-0.5 font-semibold text-sunrise hover:text-white"
                >
                  Quản trị Admin →
                </button>
              </li>
            </ul>
          </div>

          {/* Compact Liquid Glass Trust Pill */}
          <div className="bm-glass-dark rounded-2xl p-3.5 text-xs md:max-w-[220px]">
            <div className="flex items-center gap-1.5 font-bold text-sunrise">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Giữ chỗ 0đ cọc trước</span>
            </div>
            <p className="mt-1 leading-relaxed text-forest-100/80">
              Kiểm tra phòng &amp; khoang cabin thực tế, xác nhận xong mới thanh toán.
            </p>
          </div>
        </div>

        {/* Slim Bottom Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-forest-200/70">
          <span>© 2026 BảnMây Travel · Hành trình săn mây vùng cao Việt Nam.</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-sunrise" aria-hidden="true" />
            Sơn La · Lào Cai · Yên Bái · Hà Giang
          </span>
        </div>
      </div>
    </footer>
  )
}
