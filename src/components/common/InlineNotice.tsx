import { AlertCircle } from 'lucide-react'
import { cn } from '../../lib/utils'

/* ================================================================
   InlineNotice — reusable subtle inline notice / error pattern.
   Supports calm info notices and non-alarming error recovery.
   ================================================================ */

export type NoticeTone = 'neutral' | 'error'

interface InlineNoticeProps {
  message: string
  tone?: NoticeTone
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function InlineNotice({
  message,
  tone = 'neutral',
  actionLabel,
  onAction,
  className,
}: InlineNoticeProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg border px-4 py-3 text-sm flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between',
        tone === 'error'
          ? 'border-destructive/30 bg-destructive/5 text-ink'
          : 'border-border bg-sand/60 text-muted-foreground',
        className,
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {tone === 'error' && (
          <AlertCircle
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0 mt-0.5 text-destructive"
          />
        )}
        <span className="leading-snug">{message}</span>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={cn(
            'self-start sm:self-center shrink-0',
            'px-3 py-1.5 rounded-md border border-border bg-surface',
            'text-xs font-medium text-ink hover:bg-sage/50',
            'transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

