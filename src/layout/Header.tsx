import { useEffect } from 'react'
import { usePage } from '../hooks/usePage'

/* ----------------------------------------------------------------
   Header — mobile top bar (< md) + global Ctrl/Cmd+K shortcut.
   On desktop/tablet (md+), the logo lives at the top of the left
   rail column so page content uses the full shell height.
   ---------------------------------------------------------------- */

function formatShortDate(): string {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function Header() {
  const { page, navigate } = usePage()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        navigate('search')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate])

  return (
    <header className="flex md:hidden items-center justify-between gap-4 shrink-0">
      <button
        type="button"
        onClick={() => navigate('today')}
        aria-label="MindDump — go to Today"
        className="flex items-center gap-2.5 rounded-full py-1 pr-2 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
      >
        <img
          src="/favicon.svg"
          alt=""
          aria-hidden="true"
          className="h-8 w-8 shrink-0"
        />
        <span className="text-[16px] font-semibold tracking-tight text-[var(--ink)]">
          MindDump
        </span>
      </button>

      {page !== 'today' && (
        <span className="inline-flex h-8 items-center rounded-full bg-card px-3.5 font-mono text-xs text-[var(--muted)] shadow-[var(--shadow-faint)]">
          {formatShortDate()}
        </span>
      )}
    </header>
  )
}
