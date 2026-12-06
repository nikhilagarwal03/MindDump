import { useState, useRef, useEffect, useCallback, useId } from 'react'
import { ArrowLeft } from 'lucide-react'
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
            'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full',
            'bg-card text-sm font-medium text-[var(--muted)] shadow-[var(--shadow-faint)]',
            'hover:text-[var(--ink)] hover:bg-card/90',
            'transition-colors duration-150',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
          )}
        >
          <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Today</span>
        </button>
      </div>

      {/* Heading */}
      <header className="flex flex-col gap-2 px-1">
        <p className="font-mono text-[13px] text-[var(--muted)]">
          Review your thoughts
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
          Anything to add or change?
        </h1>
        <p className="text-[15px] text-[var(--muted)] leading-relaxed">
          Give it a quick read. Make sure we&apos;ve got it right.
        </p>
      </header>

      {/* Transcript editor */}
      <section aria-labelledby="transcript-editor-label" className="flex flex-col gap-2.5">
        <label id="transcript-editor-label" htmlFor={textareaId} className="sr-only">
          Transcript
        </label>

        <div className="rounded-[24px] bg-card p-5 sm:p-6 shadow-[var(--shadow-faint)]">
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
              'w-full resize-none overflow-hidden border-0 bg-transparent p-0',
              'text-[18px] text-[var(--ink)] leading-[1.7]',
              'placeholder:text-[var(--muted)]/75',
              'outline-none focus:ring-0',
              'min-h-[14rem]',
            )}
          />
        </div>

        {/* Subtle informational word count */}
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-xs text-[var(--muted)]">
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
      <div className="flex flex-col gap-4 pt-4 border-t border-[var(--line)]">
        {confirmingDiscard ? (
          <div
            role="alertdialog"
            aria-label="Confirm discard"
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[20px] bg-card px-5 py-4 shadow-[var(--shadow-faint)]"
          >
            <p className="text-sm text-[var(--ink)]">
              Discard this draft? Your current text will be cleared.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingDiscard(false)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium text-[var(--ink)]',
                  'bg-[var(--inset)] hover:bg-foreground/10',
                  'transition-colors duration-150',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                )}
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onDiscard}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium',
                  'bg-destructive text-[#FFFEFB] hover:bg-destructive/90',
                  'transition-colors duration-150',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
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
                'px-5 h-11 rounded-full text-sm font-medium',
                'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-foreground/5',
                'transition-colors duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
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
                'inline-flex items-center justify-center',
                'rounded-full h-11 px-6 text-sm font-medium',
                'transition-all duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
                isEmpty || isProcessing
                  ? 'bg-[var(--ink)]/30 text-[#FFFEFB] cursor-not-allowed'
                  : 'bg-[var(--ink)] text-[#FFFEFB] hover:bg-[#2E251D] active:scale-[0.98]',
              )}
            >
              <span>{isProcessing ? 'Untangling…' : 'Untangle my thoughts'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
