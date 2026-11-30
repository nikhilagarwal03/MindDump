/* ================================================================
   ProcessingState — calm, minimal indicator for future AI
   untangling (Phase 4+). Not wired to any live operation yet.
   ================================================================ */

const PROCESSING_MESSAGES = [
  'Untangling your thoughts...',
  'Finding connections...',
  'Putting things into perspective...',
] as const

interface ProcessingStateProps {
  message?: string
}

export function ProcessingState({
  message = PROCESSING_MESSAGES[0],
}: ProcessingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-border bg-surface px-6 py-10 flex flex-col items-center justify-center gap-3 text-center"
    >
      <span
        className="h-2.5 w-2.5 rounded-full bg-forest/70 animate-pulse motion-reduce:animate-none"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-ink">{message}</p>
    </div>
  )
}

