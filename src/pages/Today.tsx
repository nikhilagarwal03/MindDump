import { useState, useRef, useEffect, useCallback, useId } from 'react'
import { Mic, ArrowRight, ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { formatRelativeDate } from '../lib/date'
import { usePage } from '../hooks/usePage'
import { InlineToast } from '../components/common/InlineToast'
import type { ToastMessage } from '../components/common/InlineToast'
import type { BrainDump } from '../types/dump'
import { SAMPLE_DUMPS } from '../data/sampleDumps'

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

function generateId(): string {
  return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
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
        What's taking up space in your head?
      </h1>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Say it as it comes. It doesn't need to make sense.
      </p>
    </div>
  )
}

/* ================================================================
   B. Voice capture button
   ================================================================ */
interface VoiceCaptureProps {
  onNotReady: () => void
}

function VoiceCapture({ onNotReady }: VoiceCaptureProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 sm:py-10">
      {/* Microphone button */}
      <button
        type="button"
        onClick={onNotReady}
        aria-label="Start a voice dump"
        className={cn(
          'group relative flex items-center justify-center',
          'h-16 w-16 rounded-full',
          'bg-forest text-primary-foreground',
          'shadow-warm-sm',
          'transition-all duration-150',
          'hover:bg-forest/90 hover:shadow-warm-md',
          'active:scale-95',
          'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
        )}
      >
        <Mic size={26} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {/* Labels */}
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-sm font-medium text-ink">Start a voice dump</p>
        <p className="text-xs text-muted-foreground">
          Speak freely. We'll organise it later.
        </p>
      </div>
    </div>
  )
}

/* ================================================================
   C. Typed input area
   ================================================================ */
interface TypedInputProps {
  value: string
  onChange: (val: string) => void
  onSubmit: () => void
  textareaId: string
}

function TypedInput({ value, onChange, onSubmit, textareaId }: TypedInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  /* Auto-grow the textarea with content, capped at ~40vh */
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, window.innerHeight * 0.4)}px`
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
          // subtle shadow on focus for depth
          'focus:shadow-[0_0_0_3px_oklch(0.459_0.064_145_/_0.1)]',
          'min-h-[8rem]',
        )}
        aria-describedby="textarea-hint"
        spellCheck
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p
          id="textarea-hint"
          className="text-xs text-muted-foreground"
          aria-live="polite"
        >
          {isEmpty
            ? <span className="opacity-0 select-none hidden sm:inline" aria-hidden="true">_</span>
            : <span>{value.length} characters · ⌘ Enter to submit</span>
          }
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
  onVoiceNotReady: () => void
  typedValue: string
  onTypedChange: (val: string) => void
  onTypedSubmit: () => void
  toast: ToastMessage | null
  onDismissToast: () => void
  textareaId: string
}

function CaptureSurface({
  onVoiceNotReady,
  typedValue,
  onTypedChange,
  onTypedSubmit,
  toast,
  onDismissToast,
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
      <div className="px-6 pt-2 pb-0">
        <VoiceCapture onNotReady={onVoiceNotReady} />
      </div>

      {/* Divider with "or" */}
      <div className="relative flex items-center gap-3 px-6 py-1" aria-hidden="true">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground font-medium select-none">or</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Typed input section */}
      <div className="px-6 pt-5 pb-6 flex flex-col gap-4">
        {/* Toast appears inline above textarea */}
        <InlineToast toast={toast} onDismiss={onDismissToast} />

        <TypedInput
          value={typedValue}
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
interface DumpItemProps {
  dump: BrainDump
  onClick?: () => void
}

function DumpItem({ dump, onClick }: DumpItemProps) {
  const isPrototype = dump.kind === 'prototype'

  return (
    <article
      className={cn(
        'group relative',
        'flex flex-col gap-1.5',
        'py-4',
        'border-b border-border last:border-b-0',
        onClick && 'cursor-pointer',
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick() } : undefined}
      aria-label={onClick ? `Open: ${dump.title}` : undefined}
    >
      {/* Top row: title + chevron */}
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            'text-sm font-medium text-ink leading-snug',
            'group-hover:text-forest transition-colors duration-100',
          )}
        >
          {dump.title}
        </p>
        {onClick && (
          <ChevronRight
            size={14}
            strokeWidth={1.75}
            className="shrink-0 mt-0.5 text-muted-foreground/50 group-hover:text-forest transition-colors duration-100"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Meta row: time + thought count + prototype badge */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {formatRelativeDate(dump.savedAt)}
        </span>
        {typeof dump.thoughtCount === 'number' && (
          <>
            <span className="text-xs text-muted-foreground/40" aria-hidden>·</span>
            <span className="text-xs text-muted-foreground">
              {dump.thoughtCount} thought{dump.thoughtCount !== 1 ? 's' : ''}
            </span>
          </>
        )}
        {isPrototype && (
          <>
            <span className="text-xs text-muted-foreground/40" aria-hidden>·</span>
            <span
              className={cn(
                'text-[11px] font-medium px-1.5 py-0.5 rounded',
                'bg-sand text-muted-foreground',
                'leading-none',
              )}
            >
              Prototype draft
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
  dumps: BrainDump[]
  onViewAll: () => void
}

function RecentDumps({ dumps, onViewAll }: RecentDumpsProps) {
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
      {dumps.length === 0 ? (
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
            {dumps.map((dump) => (
              <DumpItem key={dump.id} dump={dump} />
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
}

export default function Today({ draft, onDraftChange }: TodayProps) {
  const { navigate } = usePage()
  const textareaId = useId()

  /* ---- State ---- */
  const [toast, setToast] = useState<ToastMessage | null>(null)

  /* ---- Helpers ---- */
  const showToast = useCallback((message: string, variant: ToastMessage['variant'] = 'info') => {
    setToast({ id: generateId(), message, variant })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  /* Voice not-yet-ready handler */
  const handleVoiceNotReady = useCallback(() => {
    showToast(
      'Voice recording is coming in the next development phase. Use the text input for now.',
      'info',
    )
  }, [showToast])

  /* Text submission: move to Transcript Review with the current draft intact */
  const handleTypedSubmit = useCallback(() => {
    if (!draft.trim()) return
    navigate('review')
  }, [draft, navigate])

  const recentDumps: BrainDump[] = SAMPLE_DUMPS.slice(0, 3)

  return (
    <div className="flex flex-col gap-10">
      {/* A. Greeting */}
      <GreetingSection />

      {/* B. Capture surface */}
      <CaptureSurface
        onVoiceNotReady={handleVoiceNotReady}
        typedValue={draft}
        onTypedChange={onDraftChange}
        onTypedSubmit={handleTypedSubmit}
        toast={toast}
        onDismissToast={dismissToast}
        textareaId={textareaId}
      />

      {/* C. Recent dumps */}
      <RecentDumps
        dumps={recentDumps}
        onViewAll={() => navigate('history')}
      />
    </div>
  )
}
