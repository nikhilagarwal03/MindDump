import { useEffect, useRef } from 'react'
import {
  BookOpen,
  Clock,
  Search,
  Settings,
  Info,
  X,
} from 'lucide-react'
import { cn } from '../lib/utils'
import { usePage } from '../hooks/usePage'
import type { Page } from '../types/navigation'

/* ----------------------------------------------------------------
   Navigation items
   ---------------------------------------------------------------- */
interface NavEntry {
  page: Page
  label: string
  Icon: React.ElementType
}

const PRIMARY_NAV: NavEntry[] = [
  { page: 'today',   label: 'Today',   Icon: BookOpen },
  { page: 'history', label: 'History', Icon: Clock    },
  { page: 'search',  label: 'Search',  Icon: Search   },
]

const BOTTOM_NAV: NavEntry[] = [
  { page: 'settings', label: 'Settings',       Icon: Settings },
  { page: 'about',    label: 'About MindDump', Icon: Info     },
]

/* ----------------------------------------------------------------
   NavItem — single sidebar link
   ---------------------------------------------------------------- */
interface NavItemProps {
  entry: NavEntry
  isActive: boolean
  onClick: () => void
}

function NavItem({ entry, isActive, onClick }: NavItemProps) {
  const { Icon, label } = entry
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        // base
        'group flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 lg:py-2 text-sm font-medium',
        'transition-colors duration-100',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        // states
        isActive
          ? 'bg-sage/70 text-ink'
          : 'text-muted-foreground hover:bg-sage/40 hover:text-ink',
      )}
    >
      <Icon
        size={16}
        strokeWidth={isActive ? 2 : 1.75}
        className={cn(
          'shrink-0 transition-colors duration-100',
          isActive ? 'text-forest' : 'text-muted-foreground group-hover:text-ink',
        )}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
      {/* Active indicator — a subtle left-side bar handled via border */}
      {isActive && (
        <span
          className="ml-auto h-1.5 w-1.5 rounded-full bg-forest shrink-0"
          aria-hidden="true"
        />
      )}
    </button>
  )
}

/* ----------------------------------------------------------------
   SidebarContent — shared between desktop fixed and mobile drawer
   ---------------------------------------------------------------- */
interface SidebarContentProps {
  onNavigate?: () => void  // called after a nav item click on mobile
}

function SidebarContent({ onNavigate }: SidebarContentProps) {
  const { page, navigate } = usePage()

  function handleNav(target: Page) {
    navigate(target)
    onNavigate?.()
  }

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="px-5 pt-6 pb-5 mb-3 border-b border-border bg-paper/40 select-none">
        <div className="flex items-center gap-3">
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            className="h-8 w-8 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[17px] font-semibold tracking-tight text-ink leading-none">
              MindDump
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground leading-snug">
              Clarity for an overcrowded mind
            </p>
          </div>
        </div>
      </div>

      {/* Primary nav */}
      <nav aria-label="Main navigation" className="flex-1 px-3">
        <ul role="list" className="flex flex-col gap-0.5">
          {PRIMARY_NAV.map((entry) => (
            <li key={entry.page}>
              <NavItem
                entry={entry}
                isActive={page === entry.page}
                onClick={() => handleNav(entry.page)}
              />
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom nav */}
      <div className="px-3 pb-5">
        {/* Divider */}
        <div className="mb-2 h-px bg-border" aria-hidden="true" />
        <nav aria-label="Application navigation">
          <ul role="list" className="flex flex-col gap-0.5">
            {BOTTOM_NAV.map((entry) => (
              <li key={entry.page}>
                <NavItem
                  entry={entry}
                  isActive={page === entry.page}
                  onClick={() => handleNav(entry.page)}
                />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------
   Sidebar — desktop fixed + mobile drawer
   ---------------------------------------------------------------- */
export interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Move focus into drawer when opened and close on Escape
  useEffect(() => {
    if (!mobileOpen) return
    closeButtonRef.current?.focus()
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onMobileClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [mobileOpen, onMobileClose])

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      {/* ---- Desktop sidebar (always visible ≥ lg) ---- */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:w-[240px] lg:shrink-0',
          'h-screen sticky top-0 overflow-y-auto',
          'border-r border-border',
          // Sand surface for subtle visual depth vs paper content area
          'bg-sand',
        )}
        aria-label="Sidebar"
      >
        <SidebarContent />
      </aside>

      {/* ---- Mobile drawer ---- */}
      {/* Backdrop */}
      <div
        ref={overlayRef}
        onClick={onMobileClose}
        aria-hidden="true"
        className={cn(
          'fixed inset-0 z-40 bg-ink/25',
          'lg:hidden transition-opacity duration-200',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
      />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-[240px]',
          'lg:hidden flex flex-col',
          'bg-sand border-r border-border shadow-warm-md',
          'transition-transform duration-200 ease-in-out',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Close button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onMobileClose}
          aria-label="Close navigation menu"
          className={cn(
            'absolute top-4 right-4 p-1.5 rounded-md',
            'text-muted-foreground hover:text-ink hover:bg-sage/50',
            'transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          )}
        >
          <X size={16} aria-hidden="true" />
        </button>

        <SidebarContent onNavigate={onMobileClose} />
      </div>
    </>
  )
}

