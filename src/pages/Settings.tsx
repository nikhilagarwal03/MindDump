import { useState, useEffect } from 'react'
import { cn } from '../lib/utils'
import { LANGUAGE_OPTIONS } from '../lib/language'
import type { LanguageOption } from '../lib/language'
import {
  getAllSessions,
  clearAllSessions,
  subscribeSessionsChanged,
} from '../lib/storage/sessionStorage'

/* ================================================================
   Settings — page root
   ================================================================ */
interface SettingsProps {
  language: LanguageOption
  onLanguageChange: (language: LanguageOption) => void
  onAllDataCleared?: () => void
}

export default function Settings({
  language,
  onLanguageChange,
  onAllDataCleared,
}: SettingsProps) {
  const [savedCount, setSavedCount] = useState<number>(
    () => getAllSessions().sessions.length,
  )
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [clearFeedback, setClearFeedback] = useState<{
    message: string
    isError: boolean
  } | null>(null)

  useEffect(() => {
    return subscribeSessionsChanged(() => {
      setSavedCount(getAllSessions().sessions.length)
    })
  }, [])

  function handleConfirmClearAll() {
    const res = clearAllSessions()
    setConfirmingClear(false)
    if (res.ok) {
      setSavedCount(0)
      setClearFeedback({
        message: 'All locally saved MindDump sessions have been removed from this browser.',
        isError: false,
      })
      onAllDataCleared?.()
    } else {
      setClearFeedback({
        message: res.message,
        isError: true,
      })
    }
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Page header */}
      <header className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Preferences
        </p>
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
          Make MindDump yours.
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          A few preferences for how you capture, organize, and keep your thoughts.
        </p>
      </header>

      {/* Section 1 — Speech & language */}
      <section aria-labelledby="speech-heading" className="flex flex-col gap-3">
        <h2
          id="speech-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Speech &amp; language
        </h2>

        <div className="rounded-xl border border-border bg-surface divide-y divide-border">
          {/* Speech recognition */}
          <div className="px-5 py-4 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-ink">
                Speech recognition
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Browser availability varies; voice capture will be connected in a later phase.
              </p>
            </div>
            <span className="inline-flex self-start shrink-0 rounded-md border border-border bg-sand/60 px-2.5 py-1 text-xs font-medium text-ink/80">
              Web Speech API
            </span>
          </div>

          {/* Language */}
          <div className="px-5 py-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-ink">Language</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Prototype preference only — actual language support depends on your browser&apos;s speech engine.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Preferred language"
              className="flex flex-wrap gap-2"
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = language === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onLanguageChange(option.value)}
                    className={cn(
                      'px-3.5 py-2 rounded-lg border text-sm font-medium',
                      'transition-colors duration-100',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      isSelected
                        ? 'border-forest/40 bg-sage text-ink'
                        : 'border-border bg-background text-muted-foreground hover:text-ink hover:bg-sage/40',
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — Privacy */}
      <section aria-labelledby="privacy-heading" className="flex flex-col gap-3">
        <h2
          id="privacy-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Privacy
        </h2>

        <div className="rounded-xl border border-border bg-surface px-5 py-4 flex flex-col gap-2.5 text-sm text-ink/90 leading-relaxed">
          <p>
            Saved dumps are stored locally in this browser on this device. MindDump does not currently sync saved sessions between devices.
          </p>
          <p className="text-muted-foreground">
            Browser LocalStorage is not encrypted, and clearing browser storage (by you or your browser) may remove saved thoughts. When you untangle a brain dump, the transcript is sent to the configured external AI provider.
          </p>
        </div>
      </section>

      {/* Section 4 — Your data */}
      <section aria-labelledby="data-heading" className="flex flex-col gap-3">
        <h2
          id="data-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Your data
        </h2>

        <div className="rounded-xl border border-border bg-surface divide-y divide-border">
          {/* Delete a thought */}
          <div className="px-5 py-4 flex flex-col gap-1">
            <p className="text-[15px] font-medium text-ink">
              Delete a thought
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Individual saved thoughts can be deleted from their detail view in History or Search.
            </p>
          </div>

          {/* Clear all data */}
          <div className="px-5 py-4 flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="flex flex-col gap-1">
                <p className="text-[15px] font-medium text-ink">
                  Clear all data
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Delete all locally saved MindDump sessions from this browser ({savedCount}{' '}
                  {savedCount === 1 ? 'session' : 'sessions'} stored).
                </p>
              </div>
              {!confirmingClear && (
                <button
                  type="button"
                  disabled={savedCount === 0}
                  onClick={() => {
                    setClearFeedback(null)
                    setConfirmingClear(true)
                  }}
                  className={cn(
                    'self-start sm:self-center shrink-0 px-3.5 py-1.5 rounded-lg border text-xs font-medium',
                    'transition-colors duration-100',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    savedCount === 0
                      ? 'border-border bg-background text-muted-foreground opacity-60 cursor-not-allowed'
                      : 'border-border bg-background text-ink hover:bg-sage/40',
                  )}
                >
                  Clear all data
                </button>
              )}
            </div>

            {confirmingClear && (
              <div
                role="alertdialog"
                aria-label="Confirm clear all saved data"
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border bg-sand/60 px-4 py-3"
              >
                <p className="text-xs text-ink leading-snug">
                  Delete all {savedCount} locally saved MindDump{' '}
                  {savedCount === 1 ? 'session' : 'sessions'} from this browser? This cannot be undone.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmingClear(false)}
                    className="px-3 py-1.5 rounded-md border border-border bg-surface text-xs font-medium text-ink hover:bg-sage/50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClearAll}
                    className="px-3 py-1.5 rounded-md bg-destructive text-primary-foreground text-xs font-medium hover:bg-destructive/90 transition-colors"
                  >
                    Delete all
                  </button>
                </div>
              </div>
            )}

            {clearFeedback && (
              <p
                role={clearFeedback.isError ? 'alert' : 'status'}
                aria-live="polite"
                className={cn(
                  'text-xs',
                  clearFeedback.isError ? 'text-destructive' : 'text-muted-foreground',
                )}
              >
                {clearFeedback.message}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
