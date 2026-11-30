import { useState } from 'react'
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { EXAMPLE_CLARITY_RESULT } from '../data/exampleClarityResult'

/* ================================================================
   ClarityResults — organized view of a brain dump (Phase 3.4).
   Displays predefined illustrative results clearly labeled as a
   prototype, while keeping the user's actual transcript separate.
   ================================================================ */

interface ClarityResultsProps {
  originalTranscript: string
  onBackToReview: () => void
}

export default function ClarityResults({
  originalTranscript,
  onBackToReview,
}: ClarityResultsProps) {
  const [originalExpanded, setOriginalExpanded] = useState(true)

  const { summary, thoughts, focus } = EXAMPLE_CLARITY_RESULT
  const nonEmptyThoughts = thoughts.filter((group) => group.items.length > 0)
  const focusItems = focus.slice(0, 3)
  const hasResults =
    Boolean(summary.headline.trim()) ||
    nonEmptyThoughts.length > 0 ||
    focusItems.length > 0

  return (
    <div className="flex flex-col gap-10">
      {/* A. Header & Back navigation */}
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
            Here's what's on your mind.
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            A little more clarity from everything you put down.
          </p>
        </header>

        {/* B. Honest prototype indicator */}
        <div
          role="note"
          className="rounded-lg border border-border bg-sand/60 px-4 py-2.5 flex flex-col gap-0.5"
        >
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Prototype · Example results, not AI-generated
          </p>
          <p className="text-xs text-muted-foreground">
            Showing illustrative example output. Your own text is preserved below.
          </p>
        </div>
      </div>

      {!hasResults ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center flex flex-col items-center gap-3">
          <p className="text-base font-medium text-ink">
            Nothing to untangle just yet.
          </p>
          <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
            No organized results are available for this dump right now.
          </p>
          <button
            type="button"
            onClick={onBackToReview}
            className={cn(
              'mt-1 px-4 py-2 rounded-lg border border-border bg-background',
              'text-sm font-medium text-ink hover:bg-sage/50',
              'transition-colors duration-100',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            )}
          >
            Back to transcript
          </button>
        </div>
      ) : (
        <>
          {/* C. Summary section — anchor of the page */}
          {summary.headline.trim() && (
            <section aria-labelledby="summary-heading" className="flex flex-col gap-3">
              <h2
                id="summary-heading"
                className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
              >
                The big picture
              </h2>
              <div className="rounded-xl border border-border bg-surface px-5 py-4 sm:px-6 sm:py-5 shadow-warm-xs flex flex-col gap-2.5">
                <p className="text-lg font-medium text-ink leading-snug">
                  {summary.headline}
                </p>
                {summary.supporting && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {summary.supporting}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* D. Organized thoughts */}
          {nonEmptyThoughts.length > 0 && (
            <section aria-labelledby="thoughts-heading" className="flex flex-col gap-4">
              <h2
                id="thoughts-heading"
                className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
              >
                Things you mentioned
              </h2>

              <div className="rounded-xl border border-border bg-surface divide-y divide-border">
                {nonEmptyThoughts.map((group) => (
                  <div key={group.category} className="px-5 py-4 sm:px-6 flex flex-col gap-2.5">
                    <h3 className="text-xs font-semibold tracking-wide uppercase text-forest">
                      {group.category}
                    </h3>
                    <ul className="flex flex-col gap-1.5 list-none p-0 m-0">
                      {group.items.map((item, idx) => (
                        <li
                          key={`${group.category}-${idx}`}
                          className="flex items-start gap-2.5 text-[15px] text-ink leading-relaxed"
                        >
                          <span
                            className="mt-2.5 h-1 w-1 rounded-full bg-muted-foreground/60 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* E. Focus section — only rendered when justified by example data */}
          {focusItems.length > 0 && (
            <section aria-labelledby="focus-heading" className="flex flex-col gap-3">
              <h2
                id="focus-heading"
                className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
              >
                A place to start
              </h2>

              <div className="rounded-xl border border-border bg-sage/50 px-5 py-4 sm:px-6 sm:py-5 flex flex-col gap-3">
                {focusItems.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-1.5">
                    <p className="text-[15px] font-medium text-ink leading-snug">
                      {item.title}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.reason}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* F. Original dump — user's actual transcript, collapsible */}
      <section aria-labelledby="original-dump-heading" className="pt-4 border-t border-border">
        <button
          type="button"
          onClick={() => setOriginalExpanded((prev) => !prev)}
          aria-expanded={originalExpanded}
          className={cn(
            'flex w-full items-center justify-between py-2 text-left rounded-md',
            'text-xs font-semibold tracking-wider uppercase text-muted-foreground',
            'hover:text-ink transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          <span id="original-dump-heading">Your original dump</span>
          {originalExpanded ? (
            <ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        {originalExpanded && (
          <div className="mt-3 rounded-xl border border-border bg-background px-5 py-4">
            {originalTranscript.trim() ? (
              <p className="text-sm text-ink/90 leading-relaxed whitespace-pre-wrap break-words">
                {originalTranscript}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No transcript entered.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

