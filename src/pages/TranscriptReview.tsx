import { useState, useRef, useEffect, useCallback, useId } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { InlineNotice } from '../components/common/InlineNotice'
import { ProcessingState } from '../components/common/ProcessingState'
import { untangleTranscript } from '../lib/ai/untangleClient'
import type { LanguageOption } from '../lib/language'
import type { UntangleResult } from '../types/ai'

/* ================================================================
   TranscriptReview — review and edit raw thoughts, then submit to
   /api/untangle for structured AI organization.
   ================================================================ */

interface TranscriptReviewProps {
  transcript: string
  language: LanguageOption
  onTranscriptChange: (value: string) => void
  onBack: () => void
  onUntangleSuccess: (result: UntangleResult) => void
  onDiscard: () => void
}

function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export default function TranscriptReview({
  transcript,
  language,
  onTranscriptChange,
  onBack,
  onUntangleSuccess,
  onDiscard,
}: TranscriptReviewProps) {
  const textareaId = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const [confirmingDiscard, setConfirmingDiscard] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  /* Auto-resize textarea to fit content on mount and whenever transcript changes */
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [transcript])

  /* Abort any in-flight request on unmount */
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  const handleUntangle = useCallback(async () => {
    if (!transcript.trim() || isProcessing) return

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setConfirmingDiscard(false)
    setErrorMessage(null)
    setIsProcessing(true)

    const result = await untangleTranscript(
      { transcript, language },
      controller.signal,
    )

    if (controller.signal.aborted) {
      return
    }

    setIsProcessing(false)

    if (!result.ok) {
      setErrorMessage(result.message)
      return
    }

    onUntangleSuccess(result.data)
  }, [isProcessing, language, onUntangleSuccess, transcript])

  const isEmpty = !transcript.trim()
  const wordCount = countWords(transcript)

  return (
    <div className="flex flex-col gap-8">
      {/* Top navigation */}
      <div>
        <button
          type="button"
          onClick={onBack}
          disabled={isProcessing}
          className={cn(
            'inline-flex items-center gap-1.5 -ml-1.5 px-1.5 py-1 rounded-md',
            'text-sm font-medium text-muted-foreground',
            'hover:text-ink hover:bg-sage/40',
            'transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Today</span>
        </button>
      </div>

      {/* Heading */}
      <header className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Review your thoughts
        </p>
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
          Anything to add or change?
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Give it a quick read. Make sure we&apos;ve got it right.
        </p>
      </header>

      {/* Transcript editor */}
      <section aria-labelledby="transcript-editor-label" className="flex flex-col gap-2.5">
        <label id="transcript-editor-label" htmlFor={textareaId} className="sr-only">
          Transcript
        </label>

        <textarea
          id={textareaId}
          ref={textareaRef}
          value={transcript}
          disabled={isProcessing}
          onChange={(e) => {
            onTranscriptChange(e.target.value)
            if (confirmingDiscard) setConfirmingDiscard(false)
            if (errorMessage) setErrorMessage(null)
          }}
          rows={8}
          placeholder="Your thoughts will appear here..."
          spellCheck
          className={cn(
            'w-full resize-none overflow-hidden rounded-xl border border-border',
            'bg-surface px-4 py-3.5 sm:px-5 sm:py-4',
            'text-[15px] text-ink leading-[1.7]',
            'placeholder:text-muted-foreground/70',
            'shadow-warm-xs outline-none',
            'transition-colors duration-100',
            'focus:border-forest/50 focus:shadow-[0_0_0_3px_oklch(0.459_0.064_145_/_0.1)]',
            'min-h-[14rem]',
          )}
        />

        {/* Subtle informational word count */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        </div>

        {/* Calm guidance when transcript is empty */}
        {isEmpty && !isProcessing && (
          <InlineNotice
            message="There’s nothing in your transcript yet. Add a few thoughts above, or head back to Today to start fresh."
            actionLabel="Back to Today"
            onAction={onBack}
          />
        )}
      </section>

      {/* Genuine loading state while /api/untangle is in progress */}
      {isProcessing && (
        <ProcessingState
          message="Untangling your thoughts..."
          secondaryText="Finding what's connected and separating what's on your mind."
        />
      )}

      {/* Error & retry notice */}
      {errorMessage && !isProcessing && (
        <InlineNotice
          tone="error"
          message={errorMessage}
          actionLabel="Try again"
          onAction={handleUntangle}
        />
      )}

      {/* Action bar */}
      <div className="flex flex-col gap-4 pt-2 border-t border-border">
        {confirmingDiscard ? (
          <div
            role="alertdialog"
            aria-label="Confirm discard"
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border bg-sand/60 px-4 py-3"
          >
            <p className="text-sm text-ink">
              Discard this draft? Your current text will be cleared.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingDiscard(false)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-sm font-medium text-ink',
                  'border border-border bg-surface hover:bg-sage/50',
                  'transition-colors duration-100',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                )}
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onDiscard}
                className={cn(
                  'px-3 py-1.5 rounded-md text-sm font-medium',
                  'bg-destructive text-primary-foreground hover:bg-destructive/90',
                  'transition-colors duration-100',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                )}
              >
                Yes, discard
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Secondary action: Discard */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setConfirmingDiscard(true)}
              className={cn(
                'inline-flex items-center justify-center',
                'px-3.5 py-2.5 rounded-lg text-sm font-medium',
                'text-muted-foreground hover:text-ink hover:bg-sage/40',
                'transition-colors duration-100',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              )}
            >
              Discard
            </button>

            {/* Primary action: Untangle my thoughts */}
            <button
              type="button"
              onClick={handleUntangle}
              disabled={isEmpty || isProcessing}
              aria-disabled={isEmpty || isProcessing}
              className={cn(
                'inline-flex items-center justify-center gap-2',
                'rounded-lg px-5 py-2.5 text-sm font-medium',
                'transition-all duration-100',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                isEmpty || isProcessing
                  ? 'bg-sage text-muted-foreground cursor-not-allowed opacity-60'
                  : 'bg-forest text-primary-foreground hover:bg-forest/90 active:scale-[0.98]',
              )}
            >
              <span>{isProcessing ? 'Untangling…' : 'Untangle my thoughts'}</span>
              {!isProcessing && (
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
