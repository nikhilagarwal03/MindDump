import { createContext, useContext, useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { Page } from '../types/navigation'

/* ----------------------------------------------------------------
   PageContext — lightweight client-side navigation
   
   MindDump is a single-page app with 5 flat views and no deep
   linking requirement for the MVP. A simple state-based router
   avoids the React Router dependency while keeping navigation
   clean and typed.
   ---------------------------------------------------------------- */

interface PageContextValue {
  page: Page
  navigate: (page: Page) => void
}

const PageContext = createContext<PageContextValue | null>(null)

interface PageProviderProps {
  children: ReactNode
  defaultPage?: Page
}

export function PageProvider({ children, defaultPage = 'today' }: PageProviderProps) {
  const [page, setPage] = useState<Page>(defaultPage)

  const navigate = useCallback((next: Page) => {
    setPage(next)
  }, [])

  return (
    <PageContext.Provider value={{ page, navigate }}>
      {children}
    </PageContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePage(): PageContextValue {
  const ctx = useContext(PageContext)
  if (!ctx) {
    throw new Error('usePage must be used within a <PageProvider>')
  }
  return ctx
}
