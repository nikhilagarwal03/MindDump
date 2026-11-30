import { useState, useMemo, useRef, useId } from 'react'
import { Search as SearchIcon, X, ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { formatRelativeDate } from '../lib/date'
import { searchDumps } from '../lib/searchDumps'
import type { MatchSource } from '../lib/searchDumps'
import { DumpDetail } from '../components/common/DumpDetail'
import { SAMPLE_DUMPS } from '../data/sampleDumps'
import type { BrainDump } from '../types/dump'

/* ================================================================
   Subtle match context labels
   ================================================================ */
const MATCH_CONTEXT_LABELS: Record<MatchSource, string> = {
  title: 'Matched in title',
  summary: 'Matched in summary',
  thought: 'Matched in thought',
  transcript: 'Matched in transcript',
}

/* ================================================================
   Highlight matching substring subtly without breaking accessibility
   ================================================================ */
function HighlightMatch({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim()
  if (!trimmed) return <>{text}</>

  const lowerText = text.toLowerCase()
  const lowerQuery = trimmed.toLowerCase()
  const idx = lowerText.indexOf(lowerQuery)

  if (idx === -1) return <>{text}</>

  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + trimmed.length)
  const after = text.slice(idx + trimmed.length)

  return (
    <>
      {before}
      <mark className="bg-sage text-ink rounded-[2px] px-0.5 font-medium">
        {match}
      </mark>
      {after}
    </>
  )
}

/* ================================================================
   Search — page root
   ================================================================ */
interface SearchProps {
  entries?: BrainDump[]
}

export default function Search({ entries = SAMPLE_DUMPS }: SearchProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const hasQuery = query.trim().length > 0

  const results = useMemo(
    () => searchDumps(entries, query),
    [entries, query],
  )

  const selectedEntry = useMemo(
    () => entries.find((item) => item.id === selectedId) ?? null,
    [entries, selectedId],
  )

  function handleClear() {
    setQuery('')
    inputRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape' && query.length > 0) {
      e.preventDefault()
      handleClear()
    }
  }

  if (selectedEntry) {
    return (
      <DumpDetail
        entry={selectedEntry}
        backLabel="Back to Search"
        onBack={() => setSelectedId(null)}
      />
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Find a thought
        </p>
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
          What are you looking for?
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Search across the things you've thought about.
        </p>
      </header>

      {/* Search input */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <label htmlFor={inputId} className="sr-only">
            Search brain dumps
          </label>
          <SearchIcon
            size={17}
            strokeWidth={1.75}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={inputId}
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search a thought, idea, task..."
            autoComplete="off"
            spellCheck={false}
            className={cn(
              'w-full rounded-xl border border-border bg-surface',
              'py-3.5 pl-11 pr-11',
              'text-[15px] text-ink placeholder:text-muted-foreground/70',
              'shadow-warm-xs outline-none',
              'transition-colors duration-100',
              'focus:border-forest/50 focus:shadow-[0_0_0_3px_oklch(0.459_0.064_145_/_0.1)]',
            )}
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2',
                'p-1.5 rounded-md text-muted-foreground',
                'hover:text-ink hover:bg-sage/50 transition-colors duration-100',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              )}
            >
              <X size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Prototype notice */}
        <p className="text-xs text-muted-foreground px-1">
          Searching sample entries — real saved dumps will be connected later.
        </p>
      </div>

      {/* States: Empty query | No matches | Matching results */}
      {!hasQuery ? (
        <div className="rounded-xl border border-border bg-surface/60 px-6 py-12 text-center flex flex-col items-center gap-1.5">
          <p className="text-base font-medium text-ink">
            Your thoughts are all here.
          </p>
          <p className="text-sm text-muted-foreground">
            Search whenever something comes back to mind.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-border bg-surface px-6 py-12 text-center flex flex-col items-center gap-1.5"
        >
          <p className="text-base font-medium text-ink">
            Nothing came up for that.
          </p>
          <p className="text-sm text-muted-foreground">
            Try a different word or phrase.
          </p>
        </div>
      ) : (
        <section aria-label="Search results" className="flex flex-col gap-3">
          {/* Subtle result count */}
          <p className="text-xs text-muted-foreground px-1" aria-live="polite">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </p>

          <ul
            role="list"
            className="rounded-xl border border-border bg-surface divide-y divide-border overflow-hidden list-none p-0 m-0"
          >
            {results.map(({ entry, preview, matchSource }) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={cn(
                    'group w-full text-left px-5 py-4',
                    'flex items-start justify-between gap-4',
                    'hover:bg-sage/30 transition-colors duration-100',
                    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                  )}
                >
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    {/* Title */}
                    <p className="text-[15px] font-medium text-ink leading-snug group-hover:text-forest transition-colors duration-100">
                      <HighlightMatch text={entry.title} query={query} />
                    </p>

                    {/* Relevant preview */}
                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                      <HighlightMatch text={preview} query={query} />
                    </p>

                    {/* Metadata: date + subtle match context */}
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground/80">
                      <span>{formatRelativeDate(entry.savedAt)}</span>
                      <span className="text-muted-foreground/40" aria-hidden="true">
                        ·
                      </span>
                      <span>{MATCH_CONTEXT_LABELS[matchSource]}</span>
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
