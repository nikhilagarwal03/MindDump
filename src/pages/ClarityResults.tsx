import { ArrowLeft } from 'lucide-react'
import { cn } from '../lib/utils'
import { InlineNotice } from '../components/common/InlineNotice'
import { ClarityContent } from '../components/common/ClarityContent'
import type { UntangleResult } from '../types/ai'

/* ================================================================
   ClarityResults — displays the validated AI-organized output
   from /api/untangle alongside the user's exact originalText.
   ================================================================ */

interface ClarityResultsProps {
  result: UntangleResult | null
  savedSessionId: string | null
  storageWarning: string | null
  onBackToReview: () => void
  onBackToToday: () => void
}

export default function ClarityResults({
  result,
  savedSessionId,
  storageWarning,
  onBackToReview,
  onBackToToday,
}: ClarityResultsProps) {
  if (!result) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <button
            type="button"
            onClick={onBackToReview}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full',
              'bg-card text-sm font-medium text-[var(--muted)] shadow-[var(--shadow-faint)]',
              'hover:text-[var(--ink)] hover:bg-card/90',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
            )}
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Back to transcript</span>
          </button>
        </div>

        <div className="rounded-[24px] bg-card px-6 py-12 text-center shadow-[var(--shadow-faint)] flex flex-col items-center gap-3">
          <p className="text-base font-medium text-[var(--ink)]">
            No organized results yet.
          </p>
          <p className="text-sm text-[var(--muted)] max-w-sm leading-relaxed">
            Untangle a brain dump from Today or Transcript Review to see your organized thoughts here.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onBackToReview}
              className={cn(
                'h-11 px-5 rounded-full bg-[var(--inset)]',
                'text-sm font-medium text-[var(--ink)] hover:bg-foreground/10',
                'transition-colors duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
              )}
            >
              Back to transcript
            </button>
            <button
              type="button"
              onClick={onBackToToday}
              className={cn(
                'h-11 px-6 rounded-full bg-[var(--ink)] text-[#FFFEFB]',
                'text-sm font-medium hover:bg-[#2E251D]',
                'transition-colors duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
              )}
            >
              Go to Today
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Header & Back navigation */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToReview}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full',
              'bg-card text-sm font-medium text-[var(--muted)] shadow-[var(--shadow-faint)]',
              'hover:text-[var(--ink)] hover:bg-card/90',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
            )}
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Back to transcript</span>
          </button>

          <button
            type="button"
            onClick={onBackToToday}
            className={cn(
              'inline-flex items-center justify-center h-10 px-5 rounded-full',
              'bg-[var(--ink)] text-[#FFFEFB] text-sm font-medium',
              'hover:bg-[#2E251D] active:scale-[0.98]',
              'transition-all duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
            )}
          >
            Record new thoughts
          </button>
        </div>

        <header className="flex flex-col gap-2 px-1">
          <p className="font-mono text-[13px] text-[var(--muted)]">
            Your thoughts, untangled
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
            Here&apos;s what&apos;s on your mind.
          </h1>
          <p className="text-[15px] text-[var(--muted)] leading-relaxed">
            A little more clarity from everything you put down.
            {savedSessionId && (
              <span className="text-[var(--muted)]"> · Saved in this browser</span>
            )}
          </p>
        </header>

        {storageWarning && (
          <InlineNotice tone="neutral" message={storageWarning} />
        )}
      </div>

      {/* Shared organized content */}
      <ClarityContent result={result} />

      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onBackToToday}
          className={cn(
            'inline-flex items-center justify-center h-11 px-6 rounded-full',
            'bg-[var(--ink)] text-[#FFFEFB] text-sm font-medium',
            'hover:bg-[#2E251D] active:scale-[0.98]',
            'transition-all duration-150',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
          )}
        >
          Record new thoughts
        </button>
      </div>
    </div>
  )
}
