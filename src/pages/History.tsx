import { useState, useRef, useEffect, useCallback } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { formatRelativeDate } from '../lib/date'
import {
  getAllSessions,
  subscribeSessionsChanged,
} from '../lib/storage/sessionStorage'
import { usePage } from '../hooks/usePage'
import { SavedSessionDetail } from '../components/common/SavedSessionDetail'
import { InlineNotice } from '../components/common/InlineNotice'

/* ================================================================
   Empty state — shown when no saved sessions exist
   ================================================================ */
function HistoryEmptyState({ onGoToToday }: { onGoToToday: () => void }) {
  return (
    <div className="rounded-[24px] bg-card px-6 py-14 text-center shadow-[var(--shadow-faint)] flex flex-col items-center gap-4">
      <div className="flex flex-col gap-1.5">
        <p className="text-base font-medium text-[var(--ink)]">
          Nothing here just yet.
        </p>
        <p className="text-sm text-[var(--muted)] max-w-sm leading-relaxed">
          Your thoughts will find their way here when you save your first dump.
        </p>
      </div>
      <button
        type="button"
        onClick={onGoToToday}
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
  )
}

/* ================================================================
   History — page root
   ================================================================ */
export default function History() {
  const { navigate } = usePage()
  const [{ sessions, warning }, setLoadState] = useState(() => getAllSessions())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const savedScrollTopRef = useRef(0)

  useEffect(() => {
    return subscribeSessionsChanged(() => {
      setLoadState(getAllSessions())
    })
  }, [])

  const handleOpenSession = useCallback((id: string) => {
    const main = document.getElementById('main-content')
    savedScrollTopRef.current = main?.scrollTop ?? 0
    setSelectedId(id)
    if (main) {
      main.scrollTop = 0
    }
  }, [])

  const handleBackToList = useCallback(() => {
    setSelectedId(null)
    requestAnimationFrame(() => {
      const main = document.getElementById('main-content')
      if (main) {
        main.scrollTop = savedScrollTopRef.current
      }
    })
  }, [])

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
        backLabel="Back to History"
        onBack={handleBackToList}
        onDeleted={handleDeleted}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col gap-2 px-1">
        <p className="font-mono text-[13px] text-[var(--muted)]">
          Your thoughts, over time
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
          Your mind, revisited.
        </h1>
        <p className="text-[15px] text-[var(--muted)] leading-relaxed">
          Everything you&apos;ve taken a moment to get out of your head.
        </p>
      </header>

      {warning && <InlineNotice tone="neutral" message={warning} />}

      {/* List or Empty state */}
      {sessions.length === 0 ? (
        <HistoryEmptyState onGoToToday={() => navigate('today')} />
      ) : (
        <section
          aria-label="Saved brain dumps"
          className="rounded-[24px] bg-card p-3 sm:p-4 shadow-[var(--shadow-faint)]"
        >
          <ul
            role="list"
            className="divide-y divide-[var(--line)] list-none p-0 m-0"
          >
            {sessions.map((session) => {
              const previewText = session.originalText
                .replace(/\s+/g, ' ')
                .trim()

              return (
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
                      {/* Date/time */}
                      <span className="font-mono text-xs text-[var(--muted)]">
                        {formatRelativeDate(session.createdAt)}
                      </span>

                      {/* AI summary */}
                      <p className="text-[15px] font-medium text-[var(--ink)] leading-snug line-clamp-2">
                        {session.summary}
                      </p>

                      {/* Short transcript preview */}
                      <p className="text-sm text-[var(--muted)] truncate">
                        {previewText}
                      </p>
                    </div>

                    <ChevronRight
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0 mt-1 text-[var(--muted)]/50 group-hover:text-[var(--ink)] transition-colors duration-150"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
