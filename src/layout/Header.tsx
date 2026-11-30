import { Menu } from 'lucide-react'
import { cn } from '../lib/utils'
import { usePage } from '../hooks/usePage'

/* ----------------------------------------------------------------
   Header — visible on mobile only.
   On desktop the sidebar brand already provides context.
   ---------------------------------------------------------------- */

/** Human-readable page titles shown in the mobile header */
const PAGE_TITLES: Record<string, string> = {
  today:    'Today',
  review:   'Review',
  results:  'Clarity Results',
  history:  'History',
  search:   'Search',
  settings: 'Settings',
  about:    'About MindDump',
}

interface HeaderProps {
  onMenuOpen: () => void
}

export function Header({ onMenuOpen }: HeaderProps) {
  const { page } = usePage()

  return (
    <header
      className={cn(
        'lg:hidden',
        'flex items-center gap-3 px-4 h-14',
        'border-b border-border bg-sand shrink-0',
      )}
    >
      {/* Hamburger */}
      <button
        type="button"
        onClick={onMenuOpen}
        aria-label="Open navigation menu"
        className={cn(
          'p-2 -ml-1 rounded-md',
          'text-muted-foreground hover:text-ink hover:bg-sage/50',
          'transition-colors duration-100',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        )}
      >
        <Menu size={18} aria-hidden="true" />
      </button>

      {/* Current page title + compact brand mark */}
      <div className="flex flex-1 items-center justify-between min-w-0">
        <span className="text-sm font-medium text-ink tracking-tight truncate">
          {PAGE_TITLES[page] ?? page}
        </span>
        <img
          src="/favicon.svg"
          alt=""
          aria-hidden="true"
          className="h-6 w-6 shrink-0"
        />
      </div>
    </header>
  )
}

