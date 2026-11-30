import { ArrowLeft } from 'lucide-react'
import { cn } from '../../lib/utils'
import { formatFullDate } from '../../lib/date'
import type { BrainDump } from '../../types/dump'

/* ================================================================
   DumpDetail — shared read-only detail view for a brain dump.
   Used by both History and Search.
   ================================================================ */

interface DumpDetailProps {
  entry: BrainDump
  backLabel: string
  onBack: () => void
}

export function DumpDetail({ entry, backLabel, onBack }: DumpDetailProps) {
  return (
    <div className="flex flex-col gap-8">
      {/* Back control */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className={cn(
            'inline-flex items-center gap-1.5 -ml-1.5 px-1.5 py-1 rounded-md',
            'text-sm font-medium text-muted-foreground',
            'hover:text-ink hover:bg-sage/40',
            'transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* Entry header */}
      <header className="flex flex-col gap-2.5">
        {entry.kind === 'sample' && (
          <p className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
            Sample entry
          </p>
        )}
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
          {entry.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{formatFullDate(entry.savedAt)}</span>
          {typeof entry.thoughtCount === 'number' && (
            <>
              <span className="text-muted-foreground/40" aria-hidden="true">
                ·
              </span>
              <span>
                {entry.thoughtCount} thought{entry.thoughtCount !== 1 ? 's' : ''}
              </span>
            </>
          )}
        </div>
      </header>

      {/* Summary */}
      <section aria-labelledby="detail-summary-heading" className="flex flex-col gap-2.5">
        <h2
          id="detail-summary-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Summary
        </h2>
        <div className="rounded-xl border border-border bg-surface px-5 py-4 shadow-warm-xs">
          <p className="text-[15px] text-ink leading-relaxed">
            {entry.summary}
          </p>
        </div>
      </section>

      {/* Original brain dump */}
      <section aria-labelledby="detail-original-heading" className="flex flex-col gap-2.5">
        <h2
          id="detail-original-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Original dump
        </h2>
        <div className="rounded-xl border border-border bg-surface px-5 py-5">
          <p className="text-[15px] text-ink/90 leading-[1.7] whitespace-pre-wrap break-words">
            {entry.excerpt}
          </p>
        </div>
      </section>
    </div>
  )
}

