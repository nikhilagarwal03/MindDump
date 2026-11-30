/**
 * Human-readable, calm error copy for future voice and AI phases.
 * Kept free of technical jargon or raw error codes.
 */

export const VOICE_ERROR_MESSAGES = {
  permissionDenied:
    'Microphone access is turned off. You can enable it in your browser settings, or type your thoughts below.',
  unsupportedBrowser:
    'Voice capture isn’t supported in this browser. You can still type whatever’s on your mind.',
  interrupted:
    'Voice capture was interrupted. Your words so far are safe — you can continue typing or try again.',
  noSpeechDetected:
    'We didn’t catch any speech. Whenever you’re ready, try speaking again or type your thoughts.',
} as const

export const AI_ERROR_MESSAGES = {
  providerFailure:
    'We couldn’t organize your thoughts right now. Your transcript is safe — you can return to it and try again later.',
  networkInterruption:
    'It looks like your connection was interrupted. Your transcript hasn’t been lost.',
  invalidResponse:
    'Something didn’t come back quite right while organizing your thoughts. Your original transcript is still intact.',
  processingFailure:
    'We ran into an issue while untangling this dump. You can head back to your transcript anytime.',
} as const

