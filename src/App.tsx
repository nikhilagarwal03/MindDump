import { useState, useCallback } from 'react'
import { PageProvider, usePage } from './hooks/usePage'
import { AppLayout } from './layout/AppLayout'
import Today            from './pages/Today'
import TranscriptReview from './pages/TranscriptReview'
import ClarityResults   from './pages/ClarityResults'
import History          from './pages/History'
import Search           from './pages/Search'
import Settings         from './pages/Settings'
import About            from './pages/About'
import type { Page } from './types/navigation'

/* ----------------------------------------------------------------
   PageRenderer — switches between page components based on the
   current navigation state and holds the single active draft.
   ---------------------------------------------------------------- */
function PageRenderer() {
  const { page, navigate } = usePage()
  const [draftTranscript, setDraftTranscript] = useState('')

  const handleBackToToday = useCallback(() => {
    navigate('today')
  }, [navigate])

  const handleGoToResults = useCallback(() => {
    navigate('results')
  }, [navigate])

  const handleBackToReview = useCallback(() => {
    navigate('review')
  }, [navigate])

  const handleDiscardDraft = useCallback(() => {
    setDraftTranscript('')
    navigate('today')
  }, [navigate])

  const pages: Record<Page, React.ReactElement> = {
    today: (
      <Today
        draft={draftTranscript}
        onDraftChange={setDraftTranscript}
      />
    ),
    review: (
      <TranscriptReview
        transcript={draftTranscript}
        onTranscriptChange={setDraftTranscript}
        onBack={handleBackToToday}
        onUntangle={handleGoToResults}
        onDiscard={handleDiscardDraft}
      />
    ),
    results: (
      <ClarityResults
        originalTranscript={draftTranscript}
        onBackToReview={handleBackToReview}
      />
    ),
    history:  <History  />,
    search:   <Search   />,
    settings: <Settings />,
    about:    <About    />,
  }

  return pages[page] ?? pages.today
}

/* ----------------------------------------------------------------
   App — root component.
   Wraps the navigation provider and application shell.
   ---------------------------------------------------------------- */
export default function App() {
  return (
    <PageProvider defaultPage="today">
      <AppLayout>
        <PageRenderer />
      </AppLayout>
    </PageProvider>
  )
}
