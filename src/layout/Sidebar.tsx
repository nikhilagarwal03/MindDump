import {
  PenLine,
  Clock,
  Search,
  Settings,
  Info,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '../lib/utils'
import { usePage } from '../hooks/usePage'
import type { Page } from '../types/navigation'

/* ----------------------------------------------------------------
   Navigation items — icon-only floating pill rail (desktop/tablet)
   and bottom floating pill bar (mobile)
   ---------------------------------------------------------------- */
interface NavEntry {
  page: Page
  label: string
  Icon: React.ElementType
}

const PRIMARY_NAV: NavEntry[] = [
  { page: 'today',   label: 'Today',   Icon: PenLine },
  { page: 'history', label: 'History', Icon: Clock   },
  { page: 'search',  label: 'Search',  Icon: Search  },
]

const SECONDARY_NAV: NavEntry[] = [
  { page: 'settings', label: 'Settings',       Icon: Settings },
  { page: 'about',    label: 'About MindDump', Icon: Info     },
]

const ALL_NAV: NavEntry[] = [...PRIMARY_NAV, ...SECONDARY_NAV]

interface RailButtonProps {
  entry: NavEntry
  isActive: boolean
  onClick: () => void
  withTooltip?: boolean
}

function RailButton({ entry, isActive, onClick, withTooltip = false }: RailButtonProps) {
  const { Icon, label } = entry

  const button = (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      onClick={onClick}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'h-11 w-11 rounded-full transition-all duration-150 hover:scale-110 active:scale-95',
        isActive
          ? 'bg-[var(--ink)] text-[#FFFEFB] hover:bg-[var(--ink)] hover:text-[#FFFEFB]'
          : 'text-[var(--muted)] hover:bg-foreground/5 hover:text-[var(--ink)]',
      )}
    >
      <Icon size={20} strokeWidth={1.85} aria-hidden="true" />
    </Button>
  )

  if (!withTooltip) return button

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

export function Sidebar() {
  const { page, navigate } = usePage()

  return (
    <>
      {/* Desktop & tablet: left column with top logo + vertically centered pill rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex w-16 flex-col items-center shrink-0"
      >
        <button
          type="button"
          onClick={() => navigate('today')}
          aria-label="MindDump — go to Today"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-95"
        >
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            className="h-8 w-8"
          />
        </button>

        <div className="flex flex-1 items-center justify-center">
          <nav className="flex w-16 flex-col items-center gap-2 rounded-full bg-card p-2 shadow-[var(--shadow-faint)]">
            <ul role="list" className="flex flex-col items-center gap-2 list-none p-0 m-0">
              {PRIMARY_NAV.map((entry) => (
                <li key={entry.page}>
                  <RailButton
                    entry={entry}
                    isActive={page === entry.page}
                    onClick={() => navigate(entry.page)}
                    withTooltip
                  />
                </li>
              ))}
            </ul>

            <div className="my-0.5 h-px w-6 bg-[var(--line)]" aria-hidden="true" />

            <ul role="list" className="flex flex-col items-center gap-2 list-none p-0 m-0">
              {SECONDARY_NAV.map((entry) => (
                <li key={entry.page}>
                  <RailButton
                    entry={entry}
                    isActive={page === entry.page}
                    onClick={() => navigate(entry.page)}
                    withTooltip
                  />
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      {/* Mobile: bottom floating pill nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 mb-[env(safe-area-inset-bottom)] rounded-full bg-card p-1.5 shadow-[0_4px_20px_rgba(31,24,18,0.08)]"
      >
        <ul role="list" className="flex items-center gap-1.5 list-none p-0 m-0">
          {ALL_NAV.map((entry) => (
            <li key={entry.page}>
              <RailButton
                entry={entry}
                isActive={page === entry.page}
                onClick={() => navigate(entry.page)}
              />
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
