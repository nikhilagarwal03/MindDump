import { useEffect, useRef, useId } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

/* ================================================================
   WelcomeModal — calm, editorial first-visit introduction.
   Shown once on initial visit; dismissing or clicking "Get started"
   persists completion in LocalStorage and reveals Today / Capture.
   ================================================================ */

interface WelcomeModalProps {
  onComplete: () => void
}

export function WelcomeModal({ onComplete }: WelcomeModalProps) {
  const titleId = useId()
  const descId = useId()
  const getStartedRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    getStartedRef.current?.focus()

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onComplete()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onComplete])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/35 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
    >
      <div
        className={cn(
          'relative w-full max-w-4xl my-auto',
          'rounded-xl border border-border bg-background shadow-warm-md overflow-hidden',
        )}
      >
        {/* Accessible heading for screen readers */}
        <h2 id={titleId} className="sr-only">
          MindDump — Clarity for an overcrowded mind
        </h2>

        {/* Subtle close (×) button */}
        <button
          type="button"
          onClick={onComplete}
          aria-label="Close welcome dialog"
          className={cn(
            'absolute top-3 right-3 z-10',
            'p-2 rounded-md text-muted-foreground',
            'hover:text-ink hover:bg-sage/60',
            'transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>

        {/* Mobile editorial framing (< sm) — uses favicon + tagline instead of wide desktop illustration */}
        <div className="sm:hidden bg-background px-6 pt-10 pb-7 flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              className="h-10 w-10 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                A voice-first thought organizer
              </p>
              <p className="mt-0.5 text-xl font-semibold tracking-tight text-ink leading-tight">
                MindDump
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            <p className="text-base font-medium text-forest leading-snug">
              Clarity for an overcrowded mind.
            </p>
            <p className="text-sm text-ink/85 leading-relaxed">
              A calm space to speak or type whatever is on your mind and turn scattered thoughts into clarity.
            </p>
          </div>
        </div>

        {/* Desktop / tablet primary visual (sm+) */}
        <div className="hidden sm:block bg-background pt-8 px-8 pb-4">
          <img
            src="/popup%20screen.jpg"
            alt="MindDump: a voice-first thought organizer that turns scattered thoughts like assignments, reminders, and app ideas into organized categories."
            className="w-full h-auto block object-contain rounded-md"
          />
        </div>

        {/* Footer action bar */}
        <div className="border-t border-border bg-surface px-5 py-4 sm:px-8 sm:py-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p id={descId} className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            No sign-ups. Privacy first. Your saved thoughts stay on your device.
          </p>

          <button
            ref={getStartedRef}
            type="button"
            onClick={onComplete}
            className={cn(
              'inline-flex w-full sm:w-auto shrink-0 items-center justify-center',
              'rounded-lg px-5 py-2.5 text-sm font-medium',
              'bg-forest text-primary-foreground',
              'hover:bg-forest/90 active:scale-[0.98] motion-reduce:active:scale-100',
              'transition-all duration-100',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            )}
          >
            Get started
          </button>
        </div>
      </div>
    </div>
  )
}
