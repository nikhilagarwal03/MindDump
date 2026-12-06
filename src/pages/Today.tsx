import { useState, useRef, useEffect, useCallback, useId } from 'react'
import { Mic, Square, Play, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '../lib/utils'
import { formatRelativeDate } from '../lib/date'
import { getSpeechLocale } from '../lib/language'
import type { LanguageOption } from '../lib/language'
import {
  getAllSessions,
  subscribeSessionsChanged,
} from '../lib/storage/sessionStorage'
import { usePage } from '../hooks/usePage'
import { useSpeechRecognition, joinTranscript } from '../hooks/useSpeechRecognition'
import { InlineNotice } from '../components/common/InlineNotice'
import { DEMO_TRANSCRIPT, isDevDemoActive } from '../lib/devDemo'
import type { SavedSession } from '../types/session'

/* ================================================================
   Utility helpers
   ================================================================ */

function formatGreetingDate(): string {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false
  if (el instanceof HTMLElement && el.isContentEditable) return true
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

const WAVE_BAR_HEIGHTS = [
  'h-5', 'h-8', 'h-12', 'h-7', 'h-14',
  'h-10', 'h-16', 'h-9', 'h-14', 'h-11',
  'h-15', 'h-8', 'h-12', 'h-7', 'h-5',
]

/* ================================================================
   Recent dumps — right column card (stacked below < 1024px)
   ================================================================ */
interface RecentDumpsProps {
  sessions: SavedSession[]
  onViewAll: () => void
}

function RecentDumps({ sessions, onViewAll }: RecentDumpsProps) {
  return (
    <section
      aria-labelledby="recent-heading"
      className="rounded-[24px] bg-card p-6 shadow-[var(--shadow-faint)]"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2
          id="recent-heading"
          className="text-[15px] font-semibold text-[var(--ink)]"
        >
          Recent dumps
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="text-sm text-[var(--muted)] transition-colors duration-150 hover:text-[var(--ink)]"
        >
          View all
        </button>
      </div>

      {sessions.length === 0 ? (
        <p className="border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]">
          Nothing here yet. Your first dump will show up here.
        </p>
      ) : (
        <ul
          role="list"
          className="border-t border-[var(--line)] divide-y divide-[var(--line)] list-none p-0 m-0"
        >
          {sessions.map((session) => (
            <li key={session.id}>
              <button
                type="button"
                onClick={onViewAll}
                className="w-full rounded-[14px] px-2.5 py-3 text-left transition-colors duration-150 hover:bg-[var(--ink)]/[0.03]"
              >
                <span className="block font-mono text-xs text-[var(--muted)]">
                  {formatRelativeDate(session.createdAt)}
                </span>
                <span className="mt-1 block truncate text-[15px] text-[var(--ink)]">
                  {session.summary}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/* ================================================================
   Today — page root
   ================================================================ */
interface TodayProps {
  draft: string
  onDraftChange: (value: string) => void
  languageOption: LanguageOption
}

export default function Today({ draft, onDraftChange, languageOption }: TodayProps) {
  const { navigate } = usePage()
  const textareaId = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [isTypingOpen, setIsTypingOpen] = useState(false)
  const [isFieldFocused, setIsFieldFocused] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const isDemoMode = import.meta.env.DEV && isDevDemoActive()
  const [demoRecording, setDemoRecording] = useState(false)

  const {
    status: voiceStatus,
    interimText,
    errorMessage: voiceError,
    start: startVoice,
    pause: pauseVoice,
    resume: resumeVoice,
    finish: finishVoice,
    cancel: cancelVoice,
    clearInterim,
  } = useSpeechRecognition({
    draft,
    onDraftChange,
    lang: getSpeechLocale(languageOption),
  })

  const displayValue = interimText ? joinTranscript(draft, interimText) : draft
  const isUnsupported = isDemoMode ? false : voiceStatus === 'unsupported'
  const isListening = isDemoMode ? demoRecording : voiceStatus === 'listening'
  const isPaused = isDemoMode ? false : voiceStatus === 'paused'
  const isError = isDemoMode ? false : voiceStatus === 'error'
  const isVoiceActive = isListening || isPaused || isError
  const hasText = Boolean(displayValue.trim())
  const showComposer = hasText || isVoiceActive || isTypingOpen

  /* Dev-only (?demo=1) progressive transcript streaming */
  useEffect(() => {
    if (!import.meta.env.DEV || !isDemoMode || !demoRecording) return
    const words = DEMO_TRANSCRIPT.split(' ')
    let index = 0
    onDraftChange('')
    const streamTimer = window.setInterval(() => {
      index += 1
      onDraftChange(words.slice(0, index).join(' '))
      if (index >= words.length) {
        window.clearInterval(streamTimer)
      }
    }, 150)
    return () => window.clearInterval(streamTimer)
  }, [demoRecording, isDemoMode, onDraftChange])

  /* Recording timer driven purely by existing voiceStatus */
  useEffect(() => {
    if (!isListening) return
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isListening])

  const handleMicToggle = useCallback(() => {
    if (isDemoMode) {
      if (demoRecording) {
        setDemoRecording(false)
        setElapsedSeconds(0)
      } else {
        setElapsedSeconds(0)
        setDemoRecording(true)
      }
      return
    }
    if (isUnsupported) return
    if (isListening) {
      finishVoice()
      setElapsedSeconds(0)
      return
    }
    if (isPaused || isError) {
      resumeVoice()
      return
    }
    setElapsedSeconds(0)
    startVoice()
  }, [demoRecording, finishVoice, isDemoMode, isError, isListening, isPaused, isUnsupported, resumeVoice, startVoice])

  /* Track focus on editable fields so Space shortcut never fires while typing */
  useEffect(() => {
    function syncFocus() {
      setIsFieldFocused(isEditableElement(document.activeElement))
    }
    document.addEventListener('focusin', syncFocus)
    document.addEventListener('focusout', syncFocus)
    return () => {
      document.removeEventListener('focusin', syncFocus)
      document.removeEventListener('focusout', syncFocus)
    }
  }, [])

  /* Space shortcut to start/stop recording when no text field is focused */
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) {
        return
      }
      if (isEditableElement(document.activeElement)) return
      const activeTag = document.activeElement?.tagName
      if (activeTag === 'BUTTON' || activeTag === 'A') return
      e.preventDefault()
      handleMicToggle()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleMicToggle])

  /* Auto-grow textarea and auto-scroll while streaming live transcript */
  useEffect(() => {
    const el = textareaRef.current
    if (!el || !showComposer) return
    el.style.height = 'auto'
    const nextHeight = Math.min(Math.max(el.scrollHeight, 140), 320)
    el.style.height = `${nextHeight}px`
    if (isListening) {
      el.scrollTop = el.scrollHeight
    }
  }, [displayValue, isListening, showComposer])

  const handleTextareaChange = useCallback(
    (nextValue: string) => {
      if (interimText) {
        if (nextValue.endsWith(interimText)) {
          const withoutInterim = nextValue.slice(0, nextValue.length - interimText.length)
          onDraftChange(
            withoutInterim.endsWith(' ') && !draft.endsWith(' ')
              ? withoutInterim.slice(0, -1)
              : withoutInterim,
          )
          return
        }
        clearInterim()
      }
      onDraftChange(nextValue)
    },
    [clearInterim, draft, interimText, onDraftChange],
  )

  const handleTypedSubmit = useCallback(() => {
    if (!displayValue.trim()) return
    if (isDemoMode) {
      setDemoRecording(false)
    }
    if (interimText) {
      onDraftChange(displayValue)
    }
    if (voiceStatus === 'listening' || voiceStatus === 'paused') {
      finishVoice()
    }
    setElapsedSeconds(0)
    navigate('review')
  }, [displayValue, finishVoice, interimText, isDemoMode, navigate, onDraftChange, voiceStatus])

  const handleOpenTyping = useCallback(() => {
    setIsTypingOpen(true)
    requestAnimationFrame(() => {
      textareaRef.current?.focus()
    })
  }, [])

  const handleBackToVoice = useCallback(() => {
    setIsTypingOpen(false)
  }, [])

  const handleClear = useCallback(() => {
    if (isDemoMode) {
      setDemoRecording(false)
    }
    if (isVoiceActive) {
      cancelVoice()
    }
    setElapsedSeconds(0)
    onDraftChange('')
    setIsTypingOpen(false)
  }, [cancelVoice, isDemoMode, isVoiceActive, onDraftChange])

  const [recentSessions, setRecentSessions] = useState<SavedSession[]>(() =>
    getAllSessions().sessions.slice(0, 5),
  )

  useEffect(() => {
    return subscribeSessionsChanged(() => {
      setRecentSessions(getAllSessions().sessions.slice(0, 5))
    })
  }, [])

  const micAriaLabel = isListening ? 'Stop voice dump' : 'Start a voice dump'
  const statusAnnouncement = isListening
    ? 'Listening. Tap to stop.'
    : isPaused
      ? 'Voice capture paused.'
      : isError
        ? 'Voice capture paused due to an error.'
        : 'Ready to record.'

  const hasRecentDumps = recentSessions.length > 0

  return (
    <div
      className={cn(
        'grid min-h-full grid-cols-1 gap-6 items-stretch',
        hasRecentDumps && 'lg:grid-cols-[minmax(0,1fr)_320px]',
      )}
    >
      {/* Main card: voice-first mic hero */}
      <section
        aria-label="Thought capture"
        className="flex min-h-full flex-col items-center justify-center rounded-[28px] bg-card px-6 py-8 sm:px-10 sm:py-14 [@media(max-height:760px)]:py-8 text-center shadow-[var(--shadow-faint)]"
      >
        <p className="font-mono text-[13px] text-[var(--muted)]">
          {formatGreetingDate()}
        </p>

        <h1 className="mt-4 max-w-[16ch] text-balance text-[34px] sm:text-[42px] lg:text-[48px] font-[520] leading-[1.08] tracking-[-0.03em] text-[var(--ink)]">
          What&apos;s taking up space in your head?
        </h1>

        <p className="mt-4 max-w-[44ch] text-base sm:text-[17px] leading-[1.6] text-[var(--muted)]">
          Say it as it comes. It doesn&apos;t need to make sense.
        </p>

        {/* Hero Mic Stage */}
        <div className="mt-12 [@media(max-height:760px)]:mt-7 flex flex-col items-center">
          <div className="relative flex h-[200px] w-[200px] items-center justify-center">
            {/* Waveform bars behind the mic while recording */}
            {isListening && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-28px] flex items-center justify-center gap-1.5"
              >
                {WAVE_BAR_HEIGHTS.map((heightClass, idx) => (
                  <span
                    key={idx}
                    style={{ animationDelay: `${idx * 75}ms` }}
                    className={cn(
                      'w-[3px] rounded-full bg-[var(--mic)]/60 mic-wave-bar mic-wave-bar-animate motion-reduce:hidden',
                      heightClass,
                    )}
                  />
                ))}
              </div>
            )}

            {/* Outer ring (200px) — 7% mic tinted over --card */}
            <span
              aria-hidden="true"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--mic) 7%, var(--card))',
              }}
              className={cn(
                'pointer-events-none absolute h-[200px] w-[200px] rounded-full',
                isListening && 'mic-ring-animate mic-ring-animate-delayed',
              )}
            />

            {/* Inner ring (164px) — 14% mic tinted over --card */}
            <span
              aria-hidden="true"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--mic) 14%, var(--card))',
              }}
              className={cn(
                'pointer-events-none absolute h-[164px] w-[164px] rounded-full',
                isListening && 'mic-ring-animate',
              )}
            />

            {/* 112px Hero Mic Button */}
            <button
              type="button"
              onClick={handleMicToggle}
              disabled={isUnsupported}
              aria-label={micAriaLabel}
              aria-pressed={isListening}
              className={cn(
                'relative z-10 flex h-28 w-28 items-center justify-center rounded-full bg-[var(--mic)] text-[#FFFEFB]',
                'transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mic)] focus-visible:ring-offset-[3px] focus-visible:ring-offset-card',
                'disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:scale-100',
              )}
            >
              {isListening ? (
                <span className="relative flex items-center justify-center">
                  <Square size={32} fill="currentColor" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="hidden motion-reduce:block absolute h-2.5 w-2.5 rounded-full bg-[var(--mic)]"
                  />
                </span>
              ) : isPaused || isError ? (
                <Play size={36} className="ml-1" aria-hidden="true" />
              ) : (
                <Mic size={40} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Live screen reader status */}
          <span className="sr-only" role="status" aria-live="polite">
            {statusAnnouncement}
          </span>

          {/* Mono timer when recording or paused */}
          {(isListening || isPaused) && (
            <p className="mt-3 font-mono text-sm tabular-nums text-[var(--ink)]">
              <span className="hidden motion-reduce:inline">Recording · </span>
              {formatTimer(elapsedSeconds)}
            </p>
          )}

          {/* Caption */}
          <p className="mt-8 [@media(max-height:760px)]:mt-5 text-[15px] font-medium text-[var(--ink)]">
            {isListening
              ? 'Listening… tap to stop'
              : isPaused || isError
                ? 'Paused — tap to resume'
                : 'Tap to start talking'}
          </p>

          {/* Pause / Cancel quick controls when voice is active */}
          {isVoiceActive && (
            <div className="mt-2.5 flex items-center gap-2">
              {isListening && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={pauseVoice}
                  className="text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  Pause
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  cancelVoice()
                  setElapsedSeconds(0)
                }}
                className="text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X size={14} aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            </div>
          )}

          {/* Space shortcut hint — >= 1024px fine-pointer devices only, hidden when a text field is focused */}
          {!isFieldFocused && !isUnsupported && (
            <p className="fine-pointer-desktop mt-2.5 items-center gap-1.5 text-xs text-[var(--muted)]">
              <kbd className="rounded-full bg-[var(--inset)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink)]">
                Space
              </kbd>
              <span>to start or stop</span>
            </p>
          )}

          {/* Secondary path toggle */}
          {!showComposer ? (
            <Button
              type="button"
              variant="ghost"
              onClick={handleOpenTyping}
              className="mt-6 [@media(max-height:760px)]:mt-4 h-9 rounded-full px-4 text-[14px] font-normal text-[var(--ink)]/70 hover:bg-[var(--ink)]/5 hover:text-[var(--ink)]"
            >
              or type instead
            </Button>
          ) : (
            !hasText &&
            !isVoiceActive && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleBackToVoice}
                className="mt-6 [@media(max-height:760px)]:mt-4 h-9 rounded-full px-4 text-[14px] font-normal text-[var(--ink)]/70 hover:bg-[var(--ink)]/5 hover:text-[var(--ink)]"
              >
                Back to voice
              </Button>
            )
          )}

          {/* Privacy note — shown ONLY while recording / paused / error */}
          {isVoiceActive && !isUnsupported && (
            <p className="mt-4 max-w-[44ch] text-[13px] text-[var(--muted)]">
              Browser speech recognition may use external services to process audio.
            </p>
          )}

          {isVoiceActive && languageOption === 'hinglish' && !isUnsupported && (
            <p className="mt-1.5 text-xs text-[var(--muted)]">
              Mixed Hindi-English recognition uses en-IN and may be inconsistent.
            </p>
          )}

          {voiceError && (
            <div className="mt-4 w-full max-w-[560px] text-left">
              <InlineNotice
                message={voiceError}
                tone={isUnsupported ? 'neutral' : 'error'}
              />
            </div>
          )}
        </div>

        {/* Transcript / Typing Inset Card */}
        {showComposer && (
          <div className="mt-8 w-full max-w-[560px] rounded-[20px] bg-[var(--inset)] p-5 text-left transition-all duration-200">
            <label htmlFor={textareaId} className="sr-only">
              Type or edit your thoughts
            </label>

            <Textarea
              id={textareaId}
              ref={textareaRef}
              value={displayValue}
              onChange={(e) => handleTextareaChange(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault()
                  if (hasText) handleTypedSubmit()
                }
              }}
              placeholder="Say it as it comes…"
              spellCheck
              aria-describedby="composer-helper"
              className="min-h-[140px] max-h-[320px] w-full resize-none overflow-y-auto rounded-none border-0 bg-transparent p-0 text-[18px] leading-[1.7] text-[var(--ink)] shadow-none placeholder:text-[var(--muted)]/75 focus-visible:border-0 focus-visible:ring-0"
            />

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <p id="composer-helper" className="text-[13px] text-[var(--muted)]">
                  Your words stay unedited until you review them.
                </p>
                {hasText && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-[13px] text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <Button
                  type="button"
                  onClick={handleTypedSubmit}
                  disabled={!hasText}
                  aria-disabled={!hasText}
                  className={cn(
                    'order-1 sm:order-2 h-11 w-full sm:w-auto rounded-full px-6 font-medium',
                    hasText
                      ? 'bg-[var(--ink)] text-[#FFFEFB] hover:bg-[#2E251D]'
                      : 'bg-[var(--ink)]/30 text-[#FFFEFB] opacity-100 cursor-not-allowed hover:bg-[var(--ink)]/30',
                  )}
                >
                  Untangle my thoughts
                </Button>

                {hasText && !isListening && !isUnsupported && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleMicToggle}
                    className="order-2 sm:order-1 h-11 w-full sm:w-auto rounded-full bg-card px-5 text-[var(--ink)] hover:bg-card/80"
                  >
                    Keep recording
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Right column: Recent dumps (only shown when at least one session exists) */}
      {hasRecentDumps && (
        <RecentDumps
          sessions={recentSessions}
          onViewAll={() => navigate('history')}
        />
      )}
    </div>
  )
}
