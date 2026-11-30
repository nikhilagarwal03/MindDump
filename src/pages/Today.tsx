import { useState, useRef, useEffect, useCallback, useId } from 'react'
import { Mic, Pause, Play, Check, X, ArrowRight } from 'lucide-react'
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
import type { VoiceStatus } from '../hooks/useSpeechRecognition'
import { InlineNotice } from '../components/common/InlineNotice'
import type { SavedSession } from '../types/session'

/* ================================================================
   Utility helpers
   ================================================================ */

function formatGreetingDate(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/* ================================================================
   A. Greeting section
   ================================================================ */
function GreetingSection() {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {formatGreetingDate()}
      </p>
      <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
        What&apos;s taking up space in your head?
      </h1>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Say it as it comes. It doesn&apos;t need to make sense.
      </p>
    </div>
  )
}

/* ================================================================
   B. Voice capture controls
   ================================================================ */
interface VoiceCaptureProps {
  status: VoiceStatus
  languageOption: LanguageOption
  errorMessage: string | null
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onFinish: () => void
  onCancel: () => void
}

function VoiceCapture({
  status,
  languageOption,
  errorMessage,
  onStart,
  onPause,
  onResume,
  onFinish,
  onCancel,
}: VoiceCaptureProps) {
  const isUnsupported = status === 'unsupported'
  const isListening = status === 'listening'
  const isPaused = status === 'paused'
  const isError = status === 'error'
  const isIdleOrUnsupported = status === 'idle' || isUnsupported

  return (
    <div className="flex flex-col items-center gap-4 py-7 sm:py-9">
      {/* Primary microphone affordance (idle / unsupported / listening / paused) */}
      {isIdleOrUnsupported ? (
        <>
          <button
            type="button"
            onClick={onStart}
            disabled={isUnsupported}
            aria-label="Start a voice dump"
            className={cn(
              'group relative flex items-center justify-center',
              'h-16 w-16 rounded-full',
              'shadow-warm-sm transition-all duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
              isUnsupported
                ? 'bg-sage text-muted-foreground cursor-not-allowed opacity-60'
                : 'bg-forest text-primary-foreground hover:bg-forest/90 hover:shadow-warm-md active:scale-95',
            )}
          >
            <Mic size={26} strokeWidth={1.75} aria-hidden="true" />
          </button>

          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-sm font-medium text-ink">Start a voice dump</p>
            <p className="text-xs text-muted-foreground">
              Speak freely. We&apos;ll organize it later.
            </p>
          </div>
        </>
      ) : (
        <div className="w-full flex flex-col items-center gap-4">
          {/* Active / paused / error status indicator */}
          <div className="flex flex-col items-center gap-2 text-center">
            <div
              className={cn(
                'flex items-center justify-center h-14 w-14 rounded-full border transition-colors duration-150',
                isListening
                  ? 'border-forest bg-sage text-forest'
                  : 'border-border bg-sand/70 text-muted-foreground',
              )}
              aria-hidden="true"
            >
              <Mic size={22} strokeWidth={1.75} />
            </div>

            {isListening && (
              <div className="flex items-center gap-2" role="status" aria-live="polite">
                <span
                  className="h-2 w-2 rounded-full bg-forest animate-pulse motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-ink">
                  Listening… speak naturally
                </span>
              </div>
            )}

            {isPaused && (
              <div className="flex flex-col items-center gap-0.5" role="status" aria-live="polite">
                <span className="text-sm font-medium text-ink">
                  Voice capture paused
                </span>
                <span className="text-xs text-muted-foreground">
                  Recognition is stopped and your words so far are kept.
                </span>
              </div>
            )}

            {isError && (
              <span className="text-sm font-medium text-ink">
                Voice capture paused
              </span>
            )}
          </div>

          {/* Session controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {isListening && (
              <button
                type="button"
                onClick={onPause}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg',
                  'border border-border bg-background text-sm font-medium text-ink',
                  'hover:bg-sage/50 transition-colors duration-100',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                )}
              >
                <Pause size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Pause</span>
              </button>
            )}

            {(isPaused || isError) && (
              <button
                type="button"
                onClick={onResume}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg',
                  'border border-border bg-background text-sm font-medium text-ink',
                  'hover:bg-sage/50 transition-colors duration-100',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                )}
              >
                <Play size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{isError ? 'Try again' : 'Resume'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onFinish}
              className={cn(
                'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg',
                'bg-forest text-primary-foreground text-sm font-medium',
                'hover:bg-forest/90 transition-colors duration-100',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              )}
            >
              <Check size={14} strokeWidth={2} aria-hidden="true" />
              <span>Finish</span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg',
                'text-sm font-medium text-muted-foreground',
                'hover:text-ink hover:bg-sage/40 transition-colors duration-100',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              )}
            >
              <X size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {/* Error / unsupported message */}
      {errorMessage && (
        <div className="w-full pt-1">
          <InlineNotice
            message={errorMessage}
            tone={isUnsupported ? 'neutral' : 'error'}
          />
        </div>
      )}

      {/* Unobtrusive privacy & language notes */}
      {!isUnsupported && (
        <div className="flex flex-col items-center gap-0.5 text-center px-2">
          <p className="text-[11px] text-muted-foreground/80 leading-relaxed">
            Browser speech recognition may use external services to process audio.
          </p>
          {languageOption === 'hinglish' && (
            <p className="text-[11px] text-muted-foreground/80 leading-relaxed">
              Mixed Hindi-English recognition uses en-IN and may be inconsistent.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/* ================================================================
   C. Typed input area
   ================================================================ */
interface TypedInputProps {
  value: string
  interimText: string
  isListening: boolean
  onChange: (val: string) => void
  onSubmit: () => void
  textareaId: string
}

function TypedInput({
  value,
  interimText,
  isListening,
  onChange,
  onSubmit,
  textareaId,
}: TypedInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  /* Auto-grow the textarea with content, capped at ~40vh without losing scroll position */
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    const maxHeight = window.innerHeight * 0.4
    const prevScrollTop = el.scrollTop
    el.style.height = 'auto'
    const nextHeight = Math.min(el.scrollHeight, maxHeight)
    el.style.height = `${nextHeight}px`
    if (el.scrollHeight > maxHeight) {
      el.scrollTop = prevScrollTop
    }
  }, [value])

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    onChange(e.target.value)
  }

  /* Submit on Cmd/Ctrl + Enter */
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      if (value.trim()) onSubmit()
    }
  }

  const isEmpty = !value.trim()

  return (
    <div className="flex flex-col gap-4">
      <label htmlFor={textareaId} className="sr-only">
        Type your thoughts here
      </label>
      <textarea
        id={textareaId}
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        rows={5}
        placeholder="Start typing whatever's on your mind..."
        className={cn(
          'w-full resize-none rounded-lg border border-border',
          'bg-background px-4 py-3.5',
          'text-sm text-ink leading-relaxed',
          'placeholder:text-muted-foreground/70',
          'outline-none',
          'transition-colors duration-100',
          'focus:border-forest/50 focus:ring-0',
          'focus:shadow-[0_0_0_3px_oklch(0.459_0.064_145_/_0.1)]',
          'min-h-[8rem]',
        )}
        aria-describedby="textarea-hint"
        spellCheck
      />

      {/* Live interim feedback line (kept separate from finalized draft) */}
      {isListening && interimText && (
        <p className="text-xs text-muted-foreground italic px-1" aria-live="polite">
          Hearing: {interimText}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p
          id="textarea-hint"
          className="text-xs text-muted-foreground"
          aria-live="polite"
        >
          {isEmpty ? (
            <span className="opacity-0 select-none hidden sm:inline" aria-hidden="true">
              _
            </span>
          ) : (
            <span>{value.length} characters · ⌘ Enter to submit</span>
          )}
        </p>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isEmpty}
          className={cn(
            'inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2',
            'rounded-lg px-4 py-2.5',
            'text-sm font-medium',
            'transition-all duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            isEmpty
              ? 'bg-sage text-muted-foreground cursor-not-allowed opacity-60'
              : 'bg-forest text-primary-foreground hover:bg-forest/90 active:scale-[0.98]',
          )}
          aria-disabled={isEmpty}
        >
          Untangle my thoughts
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        </button>
      </div>
    </div>
  )
}

/* ================================================================
   D. Capture surface — wraps voice + divider + typed input
   ================================================================ */
interface CaptureSurfaceProps {
  voiceStatus: VoiceStatus
  languageOption: LanguageOption
  voiceError: string | null
  interimText: string
  onVoiceStart: () => void
  onVoicePause: () => void
  onVoiceResume: () => void
  onVoiceFinish: () => void
  onVoiceCancel: () => void
  typedValue: string
  onTypedChange: (val: string) => void
  onTypedSubmit: () => void
  textareaId: string
}

function CaptureSurface({
  voiceStatus,
  languageOption,
  voiceError,
  interimText,
  onVoiceStart,
  onVoicePause,
  onVoiceResume,
  onVoiceFinish,
  onVoiceCancel,
  typedValue,
  onTypedChange,
  onTypedSubmit,
  textareaId,
}: CaptureSurfaceProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface',
        'shadow-warm-xs',
        'overflow-hidden',
      )}
    >
      {/* Voice section */}
      <div className="px-4 sm:px-6 pt-2 pb-0">
        <VoiceCapture
          status={voiceStatus}
          languageOption={languageOption}
          errorMessage={voiceError}
          onStart={onVoiceStart}
          onPause={onVoicePause}
          onResume={onVoiceResume}
          onFinish={onVoiceFinish}
          onCancel={onVoiceCancel}
        />
      </div>

      {/* Divider with "or" */}
      <div className="relative flex items-center gap-3 px-4 sm:px-6 py-1" aria-hidden="true">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground font-medium select-none">or</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Typed input section */}
      <div className="px-4 sm:px-6 pt-5 pb-6 flex flex-col gap-4">
        <TypedInput
          value={typedValue}
          interimText={interimText}
          isListening={voiceStatus === 'listening'}
          onChange={onTypedChange}
          onSubmit={onTypedSubmit}
          textareaId={textareaId}
        />
      </div>
    </div>
  )
}

/* ================================================================
   E. Single recent dump item
   ================================================================ */
function DumpItem({ session }: { session: SavedSession }) {
  const thoughtCount = session.categories.reduce(
    (sum, category) => sum + category.items.length,
    0,
  )

  return (
    <article className="flex flex-col gap-1.5 py-4 border-b border-border last:border-b-0">
      <p className="text-sm font-medium text-ink leading-snug line-clamp-2">
        {session.summary}
      </p>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>{formatRelativeDate(session.createdAt)}</span>
        {thoughtCount > 0 && (
          <>
            <span className="text-muted-foreground/40" aria-hidden="true">·</span>
            <span>
              {thoughtCount} thought{thoughtCount !== 1 ? 's' : ''}
            </span>
          </>
        )}
      </div>
    </article>
  )
}

/* ================================================================
   F. Recent dumps section
   ================================================================ */
interface RecentDumpsProps {
  sessions: SavedSession[]
  onViewAll: () => void
}

function RecentDumps({ sessions, onViewAll }: RecentDumpsProps) {
  return (
    <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <h2
          id="recent-heading"
          className="text-xs font-semibold tracking-wide uppercase text-muted-foreground"
        >
          Recent dumps
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className={cn(
            'px-2 py-1 -mr-2 rounded-md text-xs font-medium text-forest',
            'hover:text-forest/80 hover:bg-sage/40 transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          View all
        </button>
      </div>

      {/* Entries or empty state */}
      {sessions.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-muted-foreground">
            Your brain dumps will appear here.
          </p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            Capture something above to get started.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface divide-y-0 overflow-hidden">
          <div className="px-5">
            {sessions.map((session) => (
              <DumpItem key={session.id} session={session} />
            ))}
          </div>
        </div>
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

  /* Display finalized draft + live interim speech together */
  const displayValue = interimText ? joinTranscript(draft, interimText) : draft

  const handleTextareaChange = useCallback(
    (nextValue: string) => {
      if (interimText) {
        // If the user edited earlier in the draft while interim speech is
        // appended at the end, strip the interim suffix so it won't be
        // duplicated when the speech engine finalizes it.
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

  /* Text submission: stop any active voice session and move to Transcript Review */
  const handleTypedSubmit = useCallback(() => {
    if (!displayValue.trim()) return
    if (interimText) {
      onDraftChange(displayValue)
    }
    if (voiceStatus === 'listening' || voiceStatus === 'paused') {
      finishVoice()
    }
    navigate('review')
  }, [displayValue, finishVoice, interimText, navigate, onDraftChange, voiceStatus])

  const [recentSessions, setRecentSessions] = useState<SavedSession[]>(() =>
    getAllSessions().sessions.slice(0, 3),
  )

  useEffect(() => {
    return subscribeSessionsChanged(() => {
      setRecentSessions(getAllSessions().sessions.slice(0, 3))
    })
  }, [])

  return (
    <div className="flex flex-col gap-10">
      {/* A. Greeting */}
      <GreetingSection />

      {/* B. Capture surface */}
      <CaptureSurface
        voiceStatus={voiceStatus}
        languageOption={languageOption}
        voiceError={voiceError}
        interimText={interimText}
        onVoiceStart={startVoice}
        onVoicePause={pauseVoice}
        onVoiceResume={resumeVoice}
        onVoiceFinish={finishVoice}
        onVoiceCancel={cancelVoice}
        typedValue={displayValue}
        onTypedChange={handleTextareaChange}
        onTypedSubmit={handleTypedSubmit}
        textareaId={textareaId}
      />

      {/* C. Recent dumps */}
      <RecentDumps
        sessions={recentSessions}
        onViewAll={() => navigate('history')}
      />
    </div>
  )
}
