/* ================================================================
   ProcessingState — calm, minimal indicator for AI untangling.
   ================================================================ */

interface ProcessingStateProps {
  message?: string
  secondaryText?: string
}

export function ProcessingState({
  message = 'Untangling your thoughts...',
  secondaryText = "Finding what's connected and separating what's on your mind.",
}: ProcessingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-border bg-surface px-6 py-8 flex flex-col items-center justify-center gap-2.5 text-center"
    >
      <span
        className="h-2.5 w-2.5 rounded-full bg-forest/70 animate-pulse motion-reduce:animate-none"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-ink">{message}</p>
      {secondaryText && (
        <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
          {secondaryText}
        </p>
      )}
    </div>
  )
}
