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
      <div className="flex flex-col gap-8">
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

        <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center flex flex-col items-center gap-3">
          <p className="text-base font-medium text-ink">
            This saved thought could not be found.
          </p>
          <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
            It may have been removed or cleared from this browser&apos;s storage.
          </p>
          <button
            type="button"
            onClick={onBack}
            className={cn(
              'mt-1 px-4 py-2 rounded-lg border border-border bg-background',
              'text-sm font-medium text-ink hover:bg-sage/50',
              'transition-colors duration-100',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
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

        <header className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            Saved thought
          </p>
          <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
            {formatFullDate(session.createdAt)}
          </h1>
        </header>
      </div>

      <ClarityContent result={session} />

      {/* Restrained individual deletion control */}
      {onDeleted && (
        <div className="pt-4 border-t border-border flex flex-col gap-3">
          {deleteError && <InlineNotice tone="error" message={deleteError} />}

          {confirmingDelete ? (
            <div
              role="alertdialog"
              aria-label="Confirm delete thought"
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border bg-sand/60 px-4 py-3"
            >
              <p className="text-sm text-ink leading-snug">
                Delete this thought? The saved dump and its AI results will be permanently removed from this browser.
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className={cn(
                    'px-3 py-1.5 rounded-md border border-border bg-surface',
                    'text-sm font-medium text-ink hover:bg-sage/50',
                    'transition-colors duration-100',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  )}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-sm font-medium',
                    'bg-destructive text-primary-foreground hover:bg-destructive/90',
                    'transition-colors duration-100',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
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
                  'inline-flex items-center gap-1.5 -ml-2 px-2 py-1.5 rounded-md',
                  'text-xs font-medium text-muted-foreground',
                  'hover:text-destructive hover:bg-destructive/5',
                  'transition-colors duration-100',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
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
