import { useState, useEffect, useCallback } from 'react'
import { PageProvider, usePage } from './hooks/usePage'
import { AppLayout } from './layout/AppLayout'
import Today            from './pages/Today'
import TranscriptReview from './pages/TranscriptReview'
import ClarityResults   from './pages/ClarityResults'
import History          from './pages/History'
import Search           from './pages/Search'
import Settings         from './pages/Settings'
import About            from './pages/About'
import {
  saveSession,
  getSessionById,
  subscribeSessionsChanged,
} from './lib/storage/sessionStorage'
import {
  hasCompletedOnboarding,
  markOnboardingCompleted,
} from './lib/storage/onboardingStorage'
import { WelcomeModal } from './components/common/WelcomeModal'
import type { Page }    from './types/navigation'
import type { LanguageOption } from './lib/language'
import type { UntangleResult } from './types/ai'

/* ----------------------------------------------------------------
   PageRenderer — switches between page components based on the
   current navigation state and holds the active session draft &
   latest AI result.
   ---------------------------------------------------------------- */
function PageRenderer() {
  const { page, navigate } = usePage()
  const [draftTranscript, setDraftTranscript] = useState('')
  const [clarityResult, setClarityResult] = useState<UntangleResult | null>(null)
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null)
  const [storageWarning, setStorageWarning] = useState<string | null>(null)
  const [languageOption, setLanguageOption] = useState<LanguageOption>('english')
  const [showWelcome, setShowWelcome] = useState<boolean>(
    () => !hasCompletedOnboarding(),
  )

  const handleCompleteWelcome = useCallback(() => {
    markOnboardingCompleted()
    setShowWelcome(false)
    navigate('today')
  }, [navigate])

  /* Clear active savedSessionId if that session is deleted or all data is cleared */
  useEffect(() => {
    return subscribeSessionsChanged(() => {
      if (savedSessionId && !getSessionById(savedSessionId)) {
        setSavedSessionId(null)
      }
    })
  }, [savedSessionId])

  const handleBackToToday = useCallback(() => {
    navigate('today')
  }, [navigate])

  const handleUntangleSuccess = useCallback(
    (result: UntangleResult) => {
      const saveOutcome = saveSession(result)

      if (saveOutcome.ok) {
        setClarityResult(saveOutcome.session)
        setSavedSessionId(saveOutcome.session.id)
        setStorageWarning(null)
      } else {
        // Keep result viewable in memory even if LocalStorage fails
        setClarityResult(result)
        setSavedSessionId(null)
        setStorageWarning(
          `${saveOutcome.message} You can still read this result now, but it won’t persist if you refresh.`,
        )
      }

      setDraftTranscript('')
      navigate('results')
    },
    [navigate],
  )

  const handleBackToReview = useCallback(() => {
    if (!draftTranscript && clarityResult?.originalText) {
      setDraftTranscript(clarityResult.originalText)
    }
    navigate('review')
  }, [clarityResult, draftTranscript, navigate])

  const handleDiscardDraft = useCallback(() => {
    setDraftTranscript('')
    setClarityResult(null)
    setSavedSessionId(null)
    setStorageWarning(null)
    navigate('today')
  }, [navigate])

  const handleAllDataCleared = useCallback(() => {
    setSavedSessionId(null)
  }, [])

  const pages: Record<Page, React.ReactElement> = {
    today: (
      <Today
        draft={draftTranscript}
        onDraftChange={setDraftTranscript}
        languageOption={languageOption}
      />
    ),
    review: (
      <TranscriptReview
        transcript={draftTranscript}
        language={languageOption}
        onTranscriptChange={setDraftTranscript}
        onBack={handleBackToToday}
        onUntangleSuccess={handleUntangleSuccess}
        onDiscard={handleDiscardDraft}
      />
    ),
    results: (
      <ClarityResults
        result={clarityResult}
        savedSessionId={savedSessionId}
        storageWarning={storageWarning}
        onBackToReview={handleBackToReview}
        onBackToToday={handleBackToToday}
      />
    ),
    history:  <History  />,
    search:   <Search   />,
    settings: (
      <Settings
        language={languageOption}
        onLanguageChange={setLanguageOption}
        onAllDataCleared={handleAllDataCleared}
      />
    ),
    about:    <About    />,
  }

  return (
    <>
      {pages[page] ?? pages.today}
      {showWelcome && <WelcomeModal onComplete={handleCompleteWelcome} />}
    </>
  )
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
