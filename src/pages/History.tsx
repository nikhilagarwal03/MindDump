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
          Everything you&apos;ve taken a moment to get out of your head.
        </p>
      </header>

      {warning && <InlineNotice tone="neutral" message={warning} />}

      {/* List or Empty state */}
      {sessions.length === 0 ? (
        <HistoryEmptyState onGoToToday={() => navigate('today')} />
      ) : (
        <section aria-label="Saved brain dumps">
          <ul
            role="list"
            className="rounded-xl border border-border bg-surface divide-y divide-border overflow-hidden list-none p-0 m-0"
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
                      'group w-full text-left px-4 py-4 sm:px-5',
                      'flex items-start justify-between gap-4',
                      'hover:bg-sage/30 transition-colors duration-100',
                      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                    )}
                  >
                    <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                      {/* Date/time */}
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeDate(session.createdAt)}
                      </span>

                      {/* AI summary */}
                      <p className="text-[15px] font-medium text-ink leading-snug line-clamp-2 group-hover:text-forest transition-colors duration-100">
                        {session.summary}
                      </p>

                      {/* Short transcript preview */}
                      <p className="text-sm text-muted-foreground truncate">
                        {previewText}
                      </p>
                    </div>

                    <ChevronRight
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0 mt-1 text-muted-foreground/40 group-hover:text-forest transition-colors duration-100"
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
