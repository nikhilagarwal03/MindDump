import { useState } from 'react'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { cn } from '../../lib/utils'
import { formatFullDate } from '../../lib/date'
import { deleteSession } from '../../lib/storage/sessionStorage'
import { ClarityContent } from './ClarityContent'
import { InlineNotice } from './InlineNotice'
import type { SavedSession } from '../../types/session'

/* ================================================================
   SavedSessionDetail — shared read-only detail view for a saved
   MindDump session. Used by both History and Search.
   ================================================================ */

interface SavedSessionDetailProps {
  session: SavedSession | null
  backLabel: string
  onBack: () => void
  onDeleted?: (id: string) => void
}

export function SavedSessionDetail({
  session,
  backLabel,
  onBack,
  onDeleted,
}: SavedSessionDetailProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  if (!session) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <button
            type="button"
            onClick={onBack}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full',
              'bg-card text-sm font-medium text-[var(--muted)] shadow-[var(--shadow-faint)]',
              'hover:text-[var(--ink)] hover:bg-card/90',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
            )}
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </div>

        <div className="rounded-[24px] bg-card px-6 py-12 text-center shadow-[var(--shadow-faint)] flex flex-col items-center gap-3">
          <p className="text-base font-medium text-[var(--ink)]">
            This saved thought could not be found.
          </p>
          <p className="text-sm text-[var(--muted)] max-w-sm leading-relaxed">
            It may have been removed or cleared from this browser&apos;s storage.
          </p>
          <button
            type="button"
            onClick={onBack}
            className={cn(
              'mt-1 h-11 px-5 rounded-full bg-[var(--inset)]',
              'text-sm font-medium text-[var(--ink)] hover:bg-foreground/10',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
            )}
          >
            {backLabel}
          </button>
        </div>
      </div>
    )
  }

  function handleConfirmDelete() {
    if (!session) return
    setDeleteError(null)
    const res = deleteSession(session.id)
    if (!res.ok) {
      setConfirmingDelete(false)
      setDeleteError(res.message)
      return
    }
    onDeleted?.(session.id)
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <div>
          <button
            type="button"
            onClick={onBack}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full',
              'bg-card text-sm font-medium text-[var(--muted)] shadow-[var(--shadow-faint)]',
              'hover:text-[var(--ink)] hover:bg-card/90',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
            )}
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </div>

        <header className="flex flex-col gap-2 px-1">
          <p className="font-mono text-[13px] text-[var(--muted)]">
            Saved thought
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
            {formatFullDate(session.createdAt)}
          </h1>
        </header>
      </div>

      <ClarityContent result={session} />

      {/* Restrained individual deletion control */}
      {onDeleted && (
        <div className="pt-4 border-t border-[var(--line)] flex flex-col gap-3">
          {deleteError && <InlineNotice tone="error" message={deleteError} />}

          {confirmingDelete ? (
            <div
              role="alertdialog"
              aria-label="Confirm delete thought"
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[20px] bg-card px-5 py-4 shadow-[var(--shadow-faint)]"
            >
              <p className="text-sm text-[var(--ink)] leading-snug">
                Delete this thought? The saved dump and its AI results will be permanently removed from this browser.
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className={cn(
                    'px-4 py-2 rounded-full bg-[var(--inset)]',
                    'text-sm font-medium text-[var(--ink)] hover:bg-foreground/10',
                    'transition-colors duration-150',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                  )}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-medium',
                    'bg-destructive text-[#FFFEFB] hover:bg-destructive/90',
                    'transition-colors duration-150',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                  )}
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null)
                  setConfirmingDelete(true)
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full',
                  'text-xs font-medium text-[var(--muted)]',
                  'hover:text-destructive hover:bg-destructive/5',
                  'transition-colors duration-150',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                )}
              >
                <Trash2 size={13} strokeWidth={1.75} aria-hidden="true" />
                <span>Delete this thought</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
