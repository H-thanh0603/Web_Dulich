import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalDialogProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'glass'
  headerBadge?: string
  children: ReactNode
}

/**
 * Native <dialog> modal following modern-web-guidance (dialog + light-dismiss-a-dialog):
 * - Opened via showModal() (browser handles inert page, focus trap, Esc, top-layer, focus return)
 * - No role="dialog" / aria-modal / body overflow:hidden hacks
 * - Declarative closedby="any" + pointerdown/pointerup outside-rect fallback for Safari
 */
export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  variant = 'default',
  headerBadge,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      dialog.returnValue = ''
      onClose()
    }
    dialog.addEventListener('close', handleClose)

    // Fallback light-dismiss when closedby="any" is not supported (e.g. Safari)
    let cleanupFallback: (() => void) | undefined
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect()
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      }
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close()
        }
        pressedOutside = false
      }
      dialog.addEventListener('pointerdown', onDown)
      dialog.addEventListener('pointerup', onUp)
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown)
        dialog.removeEventListener('pointerup', onUp)
      }
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      cleanupFallback?.()
    }
  }, [onClose])

  const sizeClass =
    size === 'sm' ? 'bm-dialog-sm' : size === 'lg' ? 'bm-dialog-lg' : ''
  const isGlass = variant === 'glass'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`bm-dialog ${sizeClass} ${isGlass ? 'bm-dialog-glass' : ''}`}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div
        className={`flex items-start justify-between gap-4 border-b px-6 py-4 ${
          isGlass
            ? 'border-white/15 bg-white/6 backdrop-blur-md'
            : 'border-forest-900/10 bg-white'
        }`}
      >
        <div className="min-w-0">
          {headerBadge && (
            <span
              className={`mb-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isGlass
                  ? 'bm-glass-pill font-mono tracking-wider text-sunrise uppercase'
                  : 'bg-forest-50 text-forest-700'
              }`}
            >
              {headerBadge}
            </span>
          )}
          <h1
            id={titleId}
            className={`text-xl font-extrabold tracking-tight sm:text-2xl ${
              isGlass ? 'text-white' : 'text-ink'
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p className={`mt-0.5 text-sm ${isGlass ? 'text-forest-100/80' : 'text-ink-muted'}`}>
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng hộp thoại"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
            isGlass
              ? 'bm-glass-pill text-white hover:bg-white/25'
              : 'border border-forest-900/10 bg-cloud text-ink hover:bg-forest-50 hover:text-forest-800'
          }`}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
    </dialog>
  )
}
