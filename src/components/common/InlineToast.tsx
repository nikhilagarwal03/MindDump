import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

/* ----------------------------------------------------------------
   InlineToast — a simple, non-blocking notification that
   auto-dismisses after a timeout.

   Intentionally lightweight: no portals, no animation library.
   Rendered inline near the triggering element so context is clear.
   ---------------------------------------------------------------- */

export type ToastVariant = 'info' | 'success' | 'warning'

export interface ToastMessage {
  id: string
  message: string
  variant?: ToastVariant
}

interface InlineToastProps {
  toast: ToastMessage | null
  onDismiss: () => void
  /** Auto-dismiss delay in ms. Default: 4000 */
  duration?: number
}

export function InlineToast({ toast, onDismiss, duration = 4000 }: InlineToastProps) {
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(onDismiss, duration)
    return () => clearTimeout(timer)
  }, [toast, onDismiss, duration])

  if (!toast) return null

  const variantStyles: Record<ToastVariant, string> = {
    info:    'bg-sage border-border text-ink',
    success: 'bg-sage border-forest/30 text-ink',
    warning: 'bg-sand border-border text-ink',
  }

  const variant = toast.variant ?? 'info'

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-start justify-between gap-3',
        'rounded-lg border px-4 py-3 text-sm leading-snug',
        variantStyles[variant],
      )}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="shrink-0 mt-0.5 text-muted-foreground hover:text-ink transition-colors"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}

