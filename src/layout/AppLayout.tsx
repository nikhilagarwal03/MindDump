import { useState } from 'react'
import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

/* ----------------------------------------------------------------
   AppLayout — the application shell.

   Structure:
   ┌──────────────┬────────────────────────────────┐
   │              │  [mobile header]                │
   │   Sidebar    │  Main content                   │
   │  (240px)     │  (fills remaining space)        │
   │              │                                 │
   └──────────────┴────────────────────────────────┘

   On mobile (< lg), the sidebar is hidden; a header with a
   hamburger button opens it as a drawer overlay.
   ---------------------------------------------------------------- */

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar — sticky on desktop, drawer on mobile */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Right side: header (mobile) + scrollable content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Mobile-only header with hamburger */}
        <Header onMenuOpen={() => setMobileMenuOpen(true)} />

        {/* Main content region */}
        <main
          id="main-content"
          className="flex-1 overflow-y-auto"
        >
          {/* Constrain, center, and pad content */}
          <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col px-4 py-8 sm:px-6 sm:py-10 md:py-12 lg:px-10">
            <div className="flex-1">{children}</div>

            <footer className="mt-14 pt-4 border-t border-border flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">
                Made as an experiment in building something meaningful.
              </p>
              <p className="text-xs text-ink/80 font-medium">
                Designed &amp; developed by{' '}
                <a
                  href="https://nikhilagarwalportfolio.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forest hover:underline underline-offset-4"
                >
                  Nikhil Agarwal
                </a>
                .
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}

