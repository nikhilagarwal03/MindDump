import { useState, useMemo, useRef, useEffect, useCallback, useId } from 'react'
import { Search as SearchIcon, X, ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { formatRelativeDate } from '../lib/date'
import {
  getAllSessions,
  subscribeSessionsChanged,
} from '../lib/storage/sessionStorage'
import { searchSessions } from '../lib/searchDumps'
import type { MatchSource } from '../lib/searchDumps'
import { usePage } from '../hooks/usePage'
import { SavedSessionDetail } from '../components/common/SavedSessionDetail'
import { InlineNotice } from '../components/common/InlineNotice'

/* ================================================================
   Subtle match context labels
   ================================================================ */
const MATCH_CONTEXT_LABELS: Record<MatchSource, string> = {
  summary: 'Matched in summary',
  category: 'Matched in category',
  item: 'Matched in thought',
  focus: 'Matched in focus',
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
export default function Search() {
  const { navigate } = usePage()
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const savedScrollTopRef = useRef(0)

  const [{ sessions, warning }, setLoadState] = useState(() => getAllSessions())
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    return subscribeSessionsChanged(() => {
      setLoadState(getAllSessions())
    })
  }, [])

  const hasQuery = query.trim().length > 0

  const results = useMemo(
    () => searchSessions(sessions, query),
    [sessions, query],
  )

  const handleOpenSession = useCallback((id: string) => {
    const main = document.getElementById('main-content')
    savedScrollTopRef.current = main?.scrollTop ?? 0
    setSelectedId(id)
    if (main) {
      main.scrollTop = 0
    }
  }, [])

  const handleBackToResults = useCallback(() => {
    setSelectedId(null)
    setLoadState(getAllSessions())
    requestAnimationFrame(() => {
      const main = document.getElementById('main-content')
      if (main) {
        main.scrollTop = savedScrollTopRef.current
      }
    })
  }, [])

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

  const handleDeleted = useCallback(() => {
    setSelectedId(null)
    setLoadState(getAllSessions())
  }, [])

  if (selectedId !== null) {
    const selectedSession =
      sessions.find((item) => item.id === selectedId) ?? null
    return (
      <SavedSessionDetail
        session={selectedSession}
        backLabel="Back to Search"
        onBack={handleBackToResults}
        onDeleted={handleDeleted}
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
          Search across the things you&apos;ve thought about.
        </p>
      </header>

      {warning && <InlineNotice tone="neutral" message={warning} />}

      {/* Search input (only shown when there are saved sessions, or always? Showing when sessions exist, and a dedicated empty state when none exist) */}
      {sessions.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center flex flex-col items-center gap-3">
          <div className="flex flex-col gap-1.5">
            <p className="text-base font-medium text-ink">
              Nothing saved yet.
            </p>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Once you untangle and save a brain dump, you&apos;ll be able to search across everything here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('today')}
            className={cn(
              'mt-1 px-4 py-2 rounded-lg text-sm font-medium',
              'bg-forest text-primary-foreground hover:bg-forest/90',
              'transition-colors duration-100',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            )}
          >
            Go to Today
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <div className="relative">
              <label htmlFor={inputId} className="sr-only">
                Search saved brain dumps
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
          </div>

          {/* States: Empty query | No matches | Matching results */}
          {!hasQuery ? (
            <div className="rounded-xl border border-border bg-surface/60 px-6 py-12 text-center flex flex-col items-center gap-1.5">
              <p className="text-base font-medium text-ink">
                Your thoughts are waiting here.
              </p>
              <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
                Search by a word, phrase, or something you remember mentioning.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-border bg-surface px-6 py-12 text-center flex flex-col items-center gap-1.5"
            >
              <p className="text-base font-medium text-ink">
                No thoughts found.
              </p>
              <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
                Try another word or phrase. It doesn&apos;t have to be exact.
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
                {results.map(({ session, preview, matchSource }) => (
                  <li key={session.id}>
                    <button
                      type="button"
                      onClick={() => handleOpenSession(session.id)}
                      className={cn(
                        'group w-full text-left px-4 py-4 sm:px-5',
                        'flex items-start justify-between gap-4',
                        'hover:bg-sage/30 transition-colors duration-100',
                        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                      )}
                    >
                      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                        {/* Date/time + match context */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{formatRelativeDate(session.createdAt)}</span>
                          <span className="text-muted-foreground/40" aria-hidden="true">
                            ·
                          </span>
                          <span>{MATCH_CONTEXT_LABELS[matchSource]}</span>
                        </div>

                        {/* AI Summary */}
                        <p className="text-[15px] font-medium text-ink leading-snug line-clamp-2 group-hover:text-forest transition-colors duration-100">
                          <HighlightMatch text={session.summary} query={query} />
                        </p>

                        {/* Relevant preview / excerpt */}
                        {preview && (
                          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed break-words">
                            <HighlightMatch text={preview} query={query} />
                          </p>
                        )}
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
        </>
      )}
    </div>
  )
}
