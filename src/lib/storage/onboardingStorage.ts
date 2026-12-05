import type { StorageLike } from './sessionStorage.ts'

export const ONBOARDING_STORAGE_KEY = 'minddump.onboarding.completed.v1'

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * Check whether the user has already completed or dismissed the first-visit welcome modal.
 * Never throws if LocalStorage is unavailable or blocked.
 */
export function hasCompletedOnboarding(
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) return false
  try {
    return storage.getItem(ONBOARDING_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

/**
 * Persist onboarding completion in LocalStorage.
 * Returns true if persisted, false if storage is unavailable/restricted.
 */
export function markOnboardingCompleted(
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(ONBOARDING_STORAGE_KEY, 'true')
    return true
  } catch {
    return false
  }
}
