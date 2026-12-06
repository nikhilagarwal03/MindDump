import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { UntangleResult } from '../../types/ai'

/* ================================================================
   ClarityContent — shared organized-thoughts body used by both
   ClarityResults and History detail view.
   ================================================================ */

interface ClarityContentProps {
  result: UntangleResult
}

export function ClarityContent({ result }: ClarityContentProps) {
  const [originalExpanded, setOriginalExpanded] = useState(true)

  const nonEmptyCategories = result.categories.filter(
    (category) => category.items.length > 0,
  )
  const focusItems = result.focus.slice(0, 3)

  return (
    <div className="flex flex-col gap-10">
      {/* Summary section — anchor of the view */}
      {result.summary.trim() && (
        <section aria-labelledby="summary-heading" className="flex flex-col gap-3">
          <h2
            id="summary-heading"
            className="px-1 font-mono text-[13px] text-[var(--muted)]"
          >
            The big picture
          </h2>
          <div className="rounded-[24px] bg-card px-6 py-5 shadow-[var(--shadow-faint)]">
            <p className="text-[16px] font-medium text-[var(--ink)] leading-relaxed">
              {result.summary}
            </p>
          </div>
        </section>
      )}

      {/* Organized thoughts — dynamic categories */}
      {nonEmptyCategories.length > 0 && (
        <section aria-labelledby="thoughts-heading" className="flex flex-col gap-3">
          <h2
            id="thoughts-heading"
            className="px-1 font-mono text-[13px] text-[var(--muted)]"
          >
            Things you mentioned
          </h2>

          <div className="rounded-[24px] bg-card shadow-[var(--shadow-faint)] divide-y divide-[var(--line)]">
            {nonEmptyCategories.map((category, groupIndex) => (
              <div
                key={`${category.type}-${groupIndex}`}
                className="px-6 py-5 flex flex-col gap-2.5"
              >
                <h3 className="font-mono text-xs font-medium text-[var(--muted)]">
                  {category.title}
                </h3>
                <ul className="flex flex-col gap-1.5 list-none p-0 m-0">
                  {category.items.map((item, idx) => (
                    <li
                      key={`${category.type}-${groupIndex}-${idx}`}
                      className="flex items-start gap-2.5 text-[15px] text-[var(--ink)] leading-relaxed"
                    >
                      <span
                        className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[var(--muted)]/60 shrink-0"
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

      {/* Focus section — omitted completely when empty */}
      {focusItems.length > 0 && (
        <section aria-labelledby="focus-heading" className="flex flex-col gap-3">
          <h2
            id="focus-heading"
            className="px-1 font-mono text-[13px] text-[var(--muted)]"
          >
            A place to start
          </h2>

          <div className="rounded-[24px] bg-card px-6 py-5 shadow-[var(--shadow-faint)] flex flex-col gap-2.5">
            {focusItems.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                {focusItems.length > 1 && (
                  <span
                    className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[var(--ink)] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <p className="text-[15px] font-medium text-[var(--ink)] leading-relaxed">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Original dump — exact originalText preserved, collapsible */}
      <section aria-labelledby="original-dump-heading" className="pt-4 border-t border-[var(--line)]">
        <button
          type="button"
          onClick={() => setOriginalExpanded((prev) => !prev)}
          aria-expanded={originalExpanded}
          className={cn(
            'flex w-full items-center justify-between px-1 py-2 text-left rounded-full',
            'font-mono text-[13px] text-[var(--muted)]',
            'hover:text-[var(--ink)] transition-colors duration-150',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mic)]',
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
          <div className="mt-3 rounded-[20px] bg-card px-6 py-5 shadow-[var(--shadow-faint)]">
            <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-wrap break-words">
              {result.originalText}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
