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
          <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10 md:py-12 lg:px-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

