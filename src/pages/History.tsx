import { useState, useMemo } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { formatRelativeDate } from '../lib/date'
import { usePage } from '../hooks/usePage'
import { DumpDetail } from '../components/common/DumpDetail'
import type { BrainDump } from '../types/dump'
import { SAMPLE_DUMPS } from '../data/sampleDumps'

/* ================================================================
   Empty state — shown when no entries exist
   ================================================================ */
function HistoryEmptyState({ onGoToToday }: { onGoToToday: () => void }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center flex flex-col items-center gap-3">
      <div className="flex flex-col gap-1.5">
        <p className="text-base font-medium text-ink">
          Nothing here just yet.
        </p>
        <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
          Your thoughts will find their way here when you save your first dump.
        </p>
      </div>
      <button
        type="button"
        onClick={onGoToToday}
        className={cn(
          'mt-1 px-4 py-2 rounded-lg text-sm font-medium',
          'bg-forest text-primary-foreground hover:bg-forest/90',
          'transition-colors duration-100',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        )}
      >
        Start a dump
      </button>
    </div>
  )
}

/* ================================================================
   History — page root
   ================================================================ */
interface HistoryProps {
  /** Allows future integration with real saved entries */
  entries?: BrainDump[]
}

export default function History({ entries = SAMPLE_DUMPS }: HistoryProps) {
  const { navigate } = usePage()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  /* Ensure chronological order, newest first */
  const sortedEntries = useMemo(
    () =>
      [...entries].sort(
        (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
      ),
    [entries],
  )

  const selectedEntry = useMemo(
    () => sortedEntries.find((item) => item.id === selectedId) ?? null,
    [sortedEntries, selectedId],
  )

  if (selectedEntry) {
    return (
      <DumpDetail
        entry={selectedEntry}
        backLabel="Back to History"
        onBack={() => setSelectedId(null)}
      />
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Your thoughts, over time
        </p>
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
          Your mind, revisited.
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Everything you've taken a moment to get out of your head.
        </p>
      </header>

      {/* Prototype transparency notice — shown when displaying sample entries */}
      {sortedEntries.some((item) => item.kind === 'sample') && (
        <div
          role="note"
          className="rounded-lg border border-border bg-sand/60 px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-ink/80">Sample entries</span> — illustrative
            archive content until saving is connected.
          </p>
        </div>
      )}

      {/* List or Empty state */}
      {sortedEntries.length === 0 ? (
        <HistoryEmptyState onGoToToday={() => navigate('today')} />
      ) : (
        <section aria-label="Saved brain dumps">
          <ul
            role="list"
            className="rounded-xl border border-border bg-surface divide-y divide-border overflow-hidden list-none p-0 m-0"
          >
            {sortedEntries.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={cn(
                    'group w-full text-left px-4 py-4 sm:px-5',
                    'flex items-start justify-between gap-4',
                    'hover:bg-sage/30 transition-colors duration-100',
                    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                  )}
                >
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    {/* Title */}
                    <p className="text-[15px] font-medium text-ink leading-snug group-hover:text-forest transition-colors duration-100">
                      {entry.title}
                    </p>

                    {/* One-line summary/preview */}
                    <p className="text-sm text-muted-foreground truncate">
                      {entry.summary}
                    </p>

                    {/* Metadata: date/time + optional thought count */}
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground/80">
                      <span>{formatRelativeDate(entry.savedAt)}</span>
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
                  </div>

                  <ChevronRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 mt-1 text-muted-foreground/40 group-hover:text-forest transition-colors duration-100"
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
