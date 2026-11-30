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
      <div className="flex flex-col gap-8">
        <div>
          <button
            type="button"
            onClick={onBackToReview}
            className={cn(
              'inline-flex items-center gap-1.5 -ml-1.5 px-1.5 py-1 rounded-md',
              'text-sm font-medium text-muted-foreground',
              'hover:text-ink hover:bg-sage/40',
              'transition-colors duration-100',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            )}
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Back to transcript</span>
          </button>
        </div>

        <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center flex flex-col items-center gap-3">
          <p className="text-base font-medium text-ink">
            No organized results yet.
          </p>
          <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
            Untangle a brain dump from Today or Transcript Review to see your organized thoughts here.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onBackToReview}
              className={cn(
                'px-4 py-2 rounded-lg border border-border bg-background',
                'text-sm font-medium text-ink hover:bg-sage/50',
                'transition-colors duration-100',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              )}
            >
              Back to transcript
            </button>
            <button
              type="button"
              onClick={onBackToToday}
              className={cn(
                'px-4 py-2 rounded-lg bg-forest text-primary-foreground',
                'text-sm font-medium hover:bg-forest/90',
                'transition-colors duration-100',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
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
        <div>
          <button
            type="button"
            onClick={onBackToReview}
            className={cn(
              'inline-flex items-center gap-1.5 -ml-1.5 px-1.5 py-1 rounded-md',
              'text-sm font-medium text-muted-foreground',
              'hover:text-ink hover:bg-sage/40',
              'transition-colors duration-100',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            )}
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Back to transcript</span>
          </button>
        </div>

        <header className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            Your thoughts, untangled
          </p>
          <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
            Here&apos;s what&apos;s on your mind.
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            A little more clarity from everything you put down.
            {savedSessionId && (
              <span className="text-muted-foreground/80"> · Saved in this browser</span>
            )}
          </p>
        </header>

        {storageWarning && (
          <InlineNotice tone="neutral" message={storageWarning} />
        )}
      </div>

      {/* Shared organized content */}
      <ClarityContent result={result} />
    </div>
  )
}
