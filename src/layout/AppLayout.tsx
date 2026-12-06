import type { ReactNode } from 'react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

/* ----------------------------------------------------------------
   AppLayout — fixed-viewport layered floating shell
   Canvas (#FAF6EF) -> locked Shell (#F1EBDF, radius 36px) ->
   Left column (Logo + centered Rail on md+) | Full-height scrollable main
   Footer sits on the Canvas outside the Shell rectangle.
   ---------------------------------------------------------------- */

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <TooltipProvider>
      <div className="flex h-dvh flex-col gap-2.5 overflow-hidden bg-[var(--canvas)] px-3 pt-3 pb-2 md:px-6 md:pt-5 md:pb-3 text-[var(--ink)]">
        <div className="mx-auto flex w-full max-w-[1400px] flex-1 min-h-0 flex-col md:flex-row gap-4 md:gap-6 overflow-hidden rounded-[36px] bg-[var(--shell)] p-4 sm:p-6">
          {/* Mobile top bar (< md) */}
          <Header />

          {/* Desktop/tablet left column (Logo + centered Rail) & mobile bottom bar */}
          <Sidebar />

          {/* Full-height scrollable inner content */}
          <main
            id="main-content"
            className="shell-scroll flex flex-1 flex-col min-w-0 min-h-0 overflow-y-auto pr-1.5 pb-20 md:pb-1"
          >
            <div className="flex-1 min-w-0">{children}</div>
          </main>
        </div>

        <footer className="mx-auto hidden md:flex w-full max-w-[1400px] items-center justify-between px-4 shrink-0">
          <p className="text-xs text-[var(--muted)]">
            Made as an experiment in building something meaningful.
          </p>
          <p className="text-xs text-[var(--muted)]">
            Designed &amp; developed by{' '}
            <a
              href="https://nikhilagarwalportfolio.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--ink)] hover:underline underline-offset-4"
            >
              Nikhil Agarwal
            </a>
            .
          </p>
        </footer>
      </div>
    </TooltipProvider>
  )
}
