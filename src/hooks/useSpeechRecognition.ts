import { useState, useRef, useEffect, useCallback } from 'react'
import type {
  SpeechRecognitionConstructor,
  SpeechRecognitionEvent,
  SpeechRecognitionErrorEvent,
  SpeechRecognitionInstance,
  WindowWithSpeechRecognition,
} from '../types/speech'

/* ================================================================
   Types
   ================================================================ */

export type VoiceStatus =
  | 'idle'
  | 'listening'
  | 'paused'
  | 'unsupported'
  | 'error'

type SessionIntent = 'idle' | 'listening' | 'pausing' | 'finishing' | 'cancelling'

interface UseSpeechRecognitionOptions {
  /** Current draft text (single source of truth in parent) */
  draft: string
  /** Update draft text */
  onDraftChange: (next: string) => void
  /** BCP-47 language tag (e.g. 'en-IN', 'hi-IN') */
  lang: string
}

export interface UseSpeechRecognitionReturn {
  status: VoiceStatus
  isSupported: boolean
  /** Current unfinalized interim speech text */
  interimText: string
  /** Human-readable error or interruption message */
  errorMessage: string | null
  start: () => void
  pause: () => void
  resume: () => void
  finish: () => void
  cancel: () => void
  clearError: () => void
  clearInterim: () => void
}

/* ================================================================
   Helpers
   ================================================================ */

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null
  const win = window as WindowWithSpeechRecognition
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null
}

/**
 * Append newly recognized text onto existing text while preserving
 * line breaks, manual edits, and engine-provided punctuation.
 */
export function joinTranscript(base: string, addition: string): string {
  const cleanAddition = addition.trimStart()
  if (!cleanAddition) return base
  if (!base) return cleanAddition

  if (/\s$/.test(base) || /^[,.;:!?)}\]]/.test(cleanAddition)) {
    return `${base}${cleanAddition}`
  }

  return `${base} ${cleanAddition}`
}

function mapRecognitionError(code: string): string {
  switch (code) {
    case 'not-allowed':
      return 'Microphone access was denied. Allow access in your browser settings and try again.'
    case 'audio-capture':
      return "We couldn't access a microphone. Check that one is connected and working."
    case 'no-speech':
      return "We didn't hear anything. You can try again whenever you're ready."
    case 'network':
      return "Speech recognition couldn't connect. Check your connection and try again."
    case 'service-not-allowed':
    case 'language-not-supported':
      return "Speech recognition isn't available right now in this browser."
    default:
      return 'Voice capture ran into an unexpected interruption. Your text so far is safe.'
  }
}

/* ================================================================
   Hook
   ================================================================ */

export function useSpeechRecognition({
  draft,
  onDraftChange,
  lang,
}: UseSpeechRecognitionOptions): UseSpeechRecognitionReturn {
  const isSupported = getSpeechRecognitionConstructor() !== null

  const [status, setStatus] = useState<VoiceStatus>(() =>
    isSupported ? 'idle' : 'unsupported',
  )
  const [interimText, setInterimText] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    isSupported
      ? null
      : 'Voice capture isn’t supported in this browser. You can type your thoughts instead.',
  )

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const intentRef = useRef<SessionIntent>('idle')
  const hasActiveSessionRef = useRef(false)
  const preSessionTextRef = useRef('')
  const nextFinalIndexRef = useRef(0)
  const fatalErrorRef = useRef(false)

  /* Always read latest draft & callback inside async SpeechRecognition handlers */
  const latestDraftRef = useRef(draft)
  const onDraftChangeRef = useRef(onDraftChange)

  useEffect(() => {
    latestDraftRef.current = draft
  }, [draft])

  useEffect(() => {
    onDraftChangeRef.current = onDraftChange
  }, [onDraftChange])

  const beginRecognition = useCallback(() => {
    const Recognition = getSpeechRecognitionConstructor()
    if (!Recognition) {
      setStatus('unsupported')
      setErrorMessage(
        'Voice capture isn’t supported in this browser. You can type your thoughts instead.',
      )
      return
    }

    // Prevent duplicate recognition instances
    if (recognitionRef.current !== null) return

    fatalErrorRef.current = false
    nextFinalIndexRef.current = 0
    setErrorMessage(null)
    setInterimText('')

    const recognition = new Recognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang

    recognition.onstart = () => {
      if (intentRef.current === 'cancelling') {
        recognition.abort()
        return
      }
      setStatus('listening')
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      if (intentRef.current === 'cancelling') return

      let finalChunk = ''
      let interimChunk = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const transcript = result?.[0]?.transcript ?? ''
        if (!transcript) continue

        if (result.isFinal) {
          if (i >= nextFinalIndexRef.current) {
            finalChunk = joinTranscript(finalChunk, transcript)
            nextFinalIndexRef.current = i + 1
          }
        } else {
          interimChunk = joinTranscript(interimChunk, transcript)
        }
      }

      if (finalChunk) {
        const updated = joinTranscript(latestDraftRef.current, finalChunk)
        latestDraftRef.current = updated
        onDraftChangeRef.current(updated)
      }

      setInterimText(interimChunk.trim())
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      // 'aborted' fires normally during cancel()
      if (event.error === 'aborted' && intentRef.current === 'cancelling') {
        return
      }

      console.warn('[MindDump SpeechRecognition]', event.error, event.message)
      fatalErrorRef.current = true
      setInterimText('')
      setErrorMessage(mapRecognitionError(event.error))
      setStatus('error')
    }

    recognition.onend = () => {
      recognitionRef.current = null
      setInterimText('')

      const intent = intentRef.current

      if (intent === 'cancelling') {
        intentRef.current = 'idle'
        hasActiveSessionRef.current = false
        setStatus('idle')
        return
      }

      if (intent === 'pausing') {
        intentRef.current = 'idle'
        setStatus('paused')
        return
      }

      if (intent === 'finishing') {
        intentRef.current = 'idle'
        hasActiveSessionRef.current = false
        setStatus('idle')
        return
      }

      // Unexpected end while in listening state
      intentRef.current = 'idle'
      if (!fatalErrorRef.current) {
        setErrorMessage(
          'Voice capture stopped unexpectedly. Your text so far is safe — you can resume or finish.',
        )
        setStatus('error')
      }
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
    } catch (err) {
      console.warn('[MindDump SpeechRecognition start failed]', err)
      recognitionRef.current = null
      intentRef.current = 'idle'
      setErrorMessage(
        "We couldn't start voice capture. Please check microphone permissions and try again.",
      )
      setStatus('error')
    }
  }, [lang])

  const start = useCallback(() => {
    if (!isSupported) {
      setStatus('unsupported')
      setErrorMessage(
        'Voice capture isn’t supported in this browser. You can type your thoughts instead.',
      )
      return
    }

    if (status === 'listening' || recognitionRef.current !== null) return

    if (!hasActiveSessionRef.current) {
      preSessionTextRef.current = latestDraftRef.current
      hasActiveSessionRef.current = true
    }

    intentRef.current = 'listening'
    beginRecognition()
  }, [beginRecognition, isSupported, status])

  const pause = useCallback(() => {
    if (status !== 'listening' || !recognitionRef.current) return
    intentRef.current = 'pausing'
    setInterimText('')
    try {
      recognitionRef.current.stop()
    } catch {
      recognitionRef.current = null
      intentRef.current = 'idle'
      setStatus('paused')
    }
  }, [status])

  const resume = useCallback(() => {
    if (!isSupported) return
    if (status !== 'paused' && status !== 'error') return
    if (recognitionRef.current !== null) return

    intentRef.current = 'listening'
    beginRecognition()
  }, [beginRecognition, isSupported, status])

  const finish = useCallback(() => {
    setInterimText('')
    setErrorMessage(null)

    if (recognitionRef.current) {
      intentRef.current = 'finishing'
      try {
        recognitionRef.current.stop()
      } catch {
        recognitionRef.current = null
        intentRef.current = 'idle'
        hasActiveSessionRef.current = false
        setStatus('idle')
      }
      return
    }

    intentRef.current = 'idle'
    hasActiveSessionRef.current = false
    setStatus('idle')
  }, [])

  const cancel = useCallback(() => {
    setInterimText('')
    setErrorMessage(null)
    intentRef.current = 'cancelling'

    // Restore text that existed before this voice session began
    const restored = preSessionTextRef.current
    latestDraftRef.current = restored
    onDraftChangeRef.current(restored)
    hasActiveSessionRef.current = false

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort()
      } catch {
        recognitionRef.current = null
        intentRef.current = 'idle'
        setStatus('idle')
      }
      return
    }

    intentRef.current = 'idle'
    setStatus(isSupported ? 'idle' : 'unsupported')
  }, [isSupported])

  const clearError = useCallback(() => {
    setErrorMessage(null)
    if (status === 'error') {
      setStatus(hasActiveSessionRef.current ? 'paused' : 'idle')
    }
  }, [status])

  const clearInterim = useCallback(() => {
    setInterimText('')
  }, [])

  // Cleanup active recognizer on unmount / navigation away
  useEffect(() => {
    return () => {
      intentRef.current = 'cancelling'
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // ignore cleanup errors
        }
        recognitionRef.current = null
      }
    }
  }, [])

  return {
    status,
    isSupported,
    interimText,
    errorMessage,
    start,
    pause,
    resume,
    finish,
    cancel,
    clearError,
    clearInterim,
  }
}
