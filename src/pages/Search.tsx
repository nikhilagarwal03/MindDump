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
      <mark className="bg-[var(--inset)] text-[var(--ink)] rounded px-1 font-medium">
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
    inputRef.current?.focus()
  }, [])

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
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col gap-2 px-1">
        <p className="font-mono text-[13px] text-[var(--muted)]">
          Find a thought
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
          What are you looking for?
        </h1>
        <p className="text-[15px] text-[var(--muted)] leading-relaxed">
          Search across the things you&apos;ve thought about.
        </p>
      </header>

      {warning && <InlineNotice tone="neutral" message={warning} />}

      {sessions.length === 0 ? (
        <div className="rounded-[24px] bg-card px-6 py-14 text-center shadow-[var(--shadow-faint)] flex flex-col items-center gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="text-base font-medium text-[var(--ink)]">
              Nothing saved yet.
            </p>
            <p className="text-sm text-[var(--muted)] max-w-sm leading-relaxed">
              Once you untangle and save a brain dump, you&apos;ll be able to search across everything here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('today')}
            className={cn(
              'mt-1 h-11 px-6 rounded-full text-sm font-medium',
              'bg-[var(--ink)] text-[#FFFEFB] hover:bg-[#2E251D]',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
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
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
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
                  'h-12 w-full rounded-full bg-card',
                  'pl-11 pr-11',
                  'text-[15px] text-[var(--ink)] placeholder:text-[var(--muted)]',
                  'shadow-[var(--shadow-faint)] outline-none border-0',
                  'transition-shadow duration-150',
                  'focus:ring-2 focus:ring-[var(--mic)]',
                )}
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear search query"
                  className={cn(
                    'absolute right-3 top-1/2 -translate-y-1/2',
                    'p-1.5 rounded-full text-[var(--muted)]',
                    'hover:text-[var(--ink)] hover:bg-foreground/5 transition-colors duration-150',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                  )}
                >
                  <X size={15} strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* States: Empty query | No matches | Matching results */}
          {!hasQuery ? (
            <div className="rounded-[24px] bg-card px-6 py-12 text-center shadow-[var(--shadow-faint)] flex flex-col items-center gap-1.5">
              <p className="text-base font-medium text-[var(--ink)]">
                Your thoughts are waiting here.
              </p>
              <p className="text-sm text-[var(--muted)] max-w-sm leading-relaxed">
                Search by a word, phrase, or something you remember mentioning.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-[24px] bg-card px-6 py-12 text-center shadow-[var(--shadow-faint)] flex flex-col items-center gap-1.5"
            >
              <p className="text-base font-medium text-[var(--ink)]">
                No thoughts found.
              </p>
              <p className="text-sm text-[var(--muted)] max-w-sm leading-relaxed">
                Try another word or phrase. It doesn&apos;t have to be exact.
              </p>
            </div>
          ) : (
            <section aria-label="Search results" className="flex flex-col gap-3">
              {/* Subtle result count */}
              <p className="font-mono text-xs text-[var(--muted)] px-1" aria-live="polite">
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </p>

              <div className="rounded-[24px] bg-card p-3 sm:p-4 shadow-[var(--shadow-faint)]">
                <ul
                  role="list"
                  className="divide-y divide-[var(--line)] list-none p-0 m-0"
                >
                  {results.map(({ session, preview, matchSource }) => (
                    <li key={session.id}>
                      <button
                        type="button"
                        onClick={() => handleOpenSession(session.id)}
                        className={cn(
                          'group w-full text-left px-4 py-4 rounded-[14px]',
                          'flex items-start justify-between gap-4',
                          'hover:bg-[var(--ink)]/[0.03] transition-colors duration-150',
                          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--mic)]',
                        )}
                      >
                        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                          {/* Date/time + match context */}
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--muted)]">
                            <span>{formatRelativeDate(session.createdAt)}</span>
                            <span className="opacity-40" aria-hidden="true">
                              ·
                            </span>
                            <span>{MATCH_CONTEXT_LABELS[matchSource]}</span>
                          </div>

                          {/* AI Summary */}
                          <p className="text-[15px] font-medium text-[var(--ink)] leading-snug line-clamp-2">
                            <HighlightMatch text={session.summary} query={query} />
                          </p>

                          {/* Relevant preview / excerpt */}
                          {preview && (
                            <p className="text-sm text-[var(--muted)] line-clamp-2 leading-relaxed break-words">
                              <HighlightMatch text={preview} query={query} />
                            </p>
                          )}
                        </div>

                        <ChevronRight
                          size={16}
                          strokeWidth={1.75}
                          className="shrink-0 mt-1 text-[var(--muted)]/50 group-hover:text-[var(--ink)] transition-colors duration-150"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
