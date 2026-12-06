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
    <div className="flex flex-col gap-8">
      {/* Page header */}
      <header className="flex flex-col gap-2 px-1">
        <p className="font-mono text-[13px] text-[var(--muted)]">
          Preferences
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
          Make MindDump yours.
        </h1>
        <p className="text-[15px] text-[var(--muted)] leading-relaxed">
          A few preferences for how you capture, organize, and keep your thoughts.
        </p>
      </header>

      {/* Section 1 — Speech & language */}
      <section aria-labelledby="speech-heading" className="flex flex-col gap-3">
        <h2
          id="speech-heading"
          className="px-1 font-mono text-[13px] text-[var(--muted)]"
        >
          Speech &amp; language
        </h2>

        <div className="rounded-[24px] bg-card shadow-[var(--shadow-faint)] divide-y divide-[var(--line)]">
          {/* Speech recognition */}
          <div className="px-6 py-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-[var(--ink)]">
                Speech recognition
              </p>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Browser availability varies; voice capture uses your browser&apos;s speech engine.
              </p>
            </div>
            <span className="inline-flex self-start shrink-0 rounded-full bg-[var(--inset)] px-3 py-1 font-mono text-xs text-[var(--ink)]">
              Web Speech API
            </span>
          </div>

          {/* Language */}
          <div className="px-6 py-5 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-[var(--ink)]">Language</p>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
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
                      'px-4 py-2 rounded-full text-sm font-medium',
                      'transition-colors duration-150',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                      isSelected
                        ? 'bg-[var(--ink)] text-[#FFFEFB]'
                        : 'bg-[var(--inset)] text-[var(--muted)] hover:text-[var(--ink)]',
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
          className="px-1 font-mono text-[13px] text-[var(--muted)]"
        >
          Privacy
        </h2>

        <div className="rounded-[24px] bg-card px-6 py-5 shadow-[var(--shadow-faint)] flex flex-col gap-2.5 text-sm text-[var(--ink)] leading-relaxed">
          <p>
            Saved dumps are stored locally in this browser on this device. MindDump does not currently sync saved sessions between devices.
          </p>
          <p className="text-[var(--muted)]">
            Browser LocalStorage is not encrypted, and clearing browser storage (by you or your browser) may remove saved thoughts. When you untangle a brain dump, the transcript is sent to the configured external AI provider.
          </p>
        </div>
      </section>

      {/* Section 3 — Your data */}
      <section aria-labelledby="data-heading" className="flex flex-col gap-3">
        <h2
          id="data-heading"
          className="px-1 font-mono text-[13px] text-[var(--muted)]"
        >
          Your data
        </h2>

        <div className="rounded-[24px] bg-card shadow-[var(--shadow-faint)] divide-y divide-[var(--line)]">
          {/* Delete a thought */}
          <div className="px-6 py-5 flex flex-col gap-1">
            <p className="text-[15px] font-medium text-[var(--ink)]">
              Delete a thought
            </p>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Individual saved thoughts can be deleted from their detail view in History or Search.
            </p>
          </div>

          {/* Clear all data */}
          <div className="px-6 py-5 flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="flex flex-col gap-1">
                <p className="text-[15px] font-medium text-[var(--ink)]">
                  Clear all data
                </p>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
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
                    'self-start sm:self-center shrink-0 px-4 py-2 rounded-full text-xs font-medium',
                    'transition-colors duration-150',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                    savedCount === 0
                      ? 'bg-[var(--inset)] text-[var(--muted)] opacity-50 cursor-not-allowed'
                      : 'bg-[var(--inset)] text-[var(--ink)] hover:bg-foreground/10',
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
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[20px] bg-[var(--inset)] px-4 py-3.5"
              >
                <p className="text-xs text-[var(--ink)] leading-snug">
                  Delete all {savedCount} locally saved MindDump{' '}
                  {savedCount === 1 ? 'session' : 'sessions'} from this browser? This cannot be undone.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmingClear(false)}
                    className="px-3.5 py-1.5 rounded-full bg-card text-xs font-medium text-[var(--ink)] hover:bg-card/80 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClearAll}
                    className="px-3.5 py-1.5 rounded-full bg-destructive text-[#FFFEFB] text-xs font-medium hover:bg-destructive/90 transition-colors"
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
                  clearFeedback.isError ? 'text-destructive' : 'text-[var(--muted)]',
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
