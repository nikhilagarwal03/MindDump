import { validateUntangleResponse } from '../ai/validateUntangle.ts'
import type { UntangleResult } from '../../types/ai.ts'
import type { SavedSession } from '../../types/session.ts'

export const SESSIONS_STORAGE_KEY = 'minddump.sessions.v1'

const sessionListeners = new Set<() => void>()

function notifySessionsChanged() {
  for (const listener of sessionListeners) {
    listener()
  }
}

/**
 * Subscribe to local session changes (same-tab writes and cross-tab storage events).
 */
export function subscribeSessionsChanged(listener: () => void): () => void {
  sessionListeners.add(listener)

  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key === SESSIONS_STORAGE_KEY || event.key === null) {
      listener()
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorageEvent)
  }

  return () => {
    sessionListeners.delete(listener)
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorageEvent)
    }
  }
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface LoadSessionsResult {
  sessions: SavedSession[]
  warning?: string
}

export type SaveSessionResult =
  | { ok: true; session: SavedSession; duplicate?: boolean }
  | { ok: false; code: string; message: string }

export type StorageWriteResult =
  | { ok: true }
  | { ok: false; code: string; message: string }

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function generateSessionId(): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID()
  }
  return `md-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim().length === 0) return false
  return !Number.isNaN(Date.parse(value))
}

function validateSavedSession(raw: unknown): SavedSession | null {
  if (!isRecord(raw)) return null
  if (typeof raw.id !== 'string' || raw.id.trim().length === 0) return null
  if (!isValidIsoTimestamp(raw.createdAt)) return null
  if (
    typeof raw.originalText !== 'string' ||
    raw.originalText.trim().length === 0
  ) {
    return null
  }

  const validatedResult = validateUntangleResponse(raw, raw.originalText)
  if (!validatedResult.ok) return null

  return {
    id: raw.id,
    createdAt: raw.createdAt,
    ...validatedResult.data,
  }
}

function sortNewestFirst(sessions: SavedSession[]): SavedSession[] {
  return [...sessions].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  )
}

/**
 * Load all valid saved sessions from LocalStorage, ordered newest first.
 * Safely ignores invalid records without wiping corrupted storage.
 */
export function getAllSessions(
  storage: StorageLike | null = getDefaultStorage(),
): LoadSessionsResult {
  if (!storage) {
    return {
      sessions: [],
      warning: 'Browser storage is unavailable.',
    }
  }

  let rawValue: string | null
  try {
    rawValue = storage.getItem(SESSIONS_STORAGE_KEY)
  } catch {
    return {
      sessions: [],
      warning: 'Could not access browser storage.',
    }
  }

  if (!rawValue) {
    return { sessions: [] }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawValue)
  } catch {
    console.warn('[MindDump storage] Malformed JSON in saved sessions.')
    return {
      sessions: [],
      warning: 'Saved sessions data could not be read cleanly.',
    }
  }

  if (!Array.isArray(parsed)) {
    console.warn('[MindDump storage] Saved sessions root is not an array.')
    return {
      sessions: [],
      warning: 'Saved sessions data has an unexpected format.',
    }
  }

  const seenIds = new Set<string>()
  const validSessions: SavedSession[] = []
  let skippedCount = 0

  for (const item of parsed) {
    const valid = validateSavedSession(item)
    if (!valid) {
      skippedCount += 1
      continue
    }
    if (seenIds.has(valid.id)) {
      skippedCount += 1
      continue
    }
    seenIds.add(valid.id)
    validSessions.push(valid)
  }

  return {
    sessions: sortNewestFirst(validSessions),
    warning:
      skippedCount > 0
        ? `${skippedCount} unreadable saved entry could not be loaded.`
        : undefined,
  }
}

export function getSessionById(
  id: string,
  storage: StorageLike | null = getDefaultStorage(),
): SavedSession | null {
  if (!id.trim()) return null
  const { sessions } = getAllSessions(storage)
  return sessions.find((session) => session.id === id) ?? null
}

/**
 * Save a validated AI untangle result to LocalStorage.
 * Prevents duplicate IDs and refuses to overwrite corrupted storage.
 */
export function saveSession(
  result: UntangleResult,
  options?: { id?: string; createdAt?: string },
  storage: StorageLike | null = getDefaultStorage(),
): SaveSessionResult {
  if (!result.originalText || result.originalText.trim().length === 0) {
    return {
      ok: false,
      code: 'EMPTY_TRANSCRIPT',
      message: 'Cannot save an empty brain dump.',
    }
  }

  const validated = validateUntangleResponse(result, result.originalText)
  if (!validated.ok) {
    return {
      ok: false,
      code: validated.code,
      message: 'Cannot save an invalid result.',
    }
  }

  if (!storage) {
    return {
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      message: 'Browser storage is unavailable in this session.',
    }
  }

  const id = options?.id?.trim() || generateSessionId()
  const createdAt =
    options?.createdAt && isValidIsoTimestamp(options.createdAt)
      ? options.createdAt
      : new Date().toISOString()

  const newSession: SavedSession = {
    id,
    createdAt,
    ...validated.data,
  }

  // Check existing storage without silently overwriting corrupted JSON
  let existingRaw: string | null
  try {
    existingRaw = storage.getItem(SESSIONS_STORAGE_KEY)
  } catch {
    return {
      ok: false,
      code: 'STORAGE_READ_FAILED',
      message: 'Could not access browser storage.',
    }
  }

  const existingSessions: SavedSession[] = []
  if (existingRaw) {
    try {
      const parsed: unknown = JSON.parse(existingRaw)
      if (!Array.isArray(parsed)) {
        return {
          ok: false,
          code: 'STORAGE_CORRUPTED',
          message: 'Existing saved data has an unexpected format and was left untouched.',
        }
      }
      for (const entry of parsed) {
        const valid = validateSavedSession(entry)
        if (valid) {
          existingSessions.push(valid)
        }
      }
    } catch {
      return {
        ok: false,
        code: 'STORAGE_CORRUPTED',
        message: 'Existing saved data could not be read and was left untouched.',
      }
    }
  }

  // Prevent duplicate IDs
  const existingDuplicate = existingSessions.find((s) => s.id === id)
  if (existingDuplicate) {
    return {
      ok: true,
      session: existingDuplicate,
      duplicate: true,
    }
  }

  const nextSessions = sortNewestFirst([newSession, ...existingSessions])

  try {
    storage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(nextSessions))
  } catch {
    return {
      ok: false,
      code: 'STORAGE_WRITE_FAILED',
      message: 'Could not save to browser storage (it may be full or restricted).',
    }
  }

  notifySessionsChanged()

  return {
    ok: true,
    session: newSession,
  }
}

export function deleteSession(
  id: string,
  storage: StorageLike | null = getDefaultStorage(),
): StorageWriteResult {
  if (!storage) {
    return {
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      message: 'Browser storage is unavailable.',
    }
  }

  const { sessions, warning } = getAllSessions(storage)
  if (warning && sessions.length === 0) {
    return {
      ok: false,
      code: 'STORAGE_CORRUPTED',
      message: warning,
    }
  }

  const exists = sessions.some((s) => s.id === id)
  if (!exists) {
    return {
      ok: false,
      code: 'SESSION_NOT_FOUND',
      message: 'That saved thought could not be found.',
    }
  }

  const next = sessions.filter((s) => s.id !== id)
  try {
    storage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(next))
    notifySessionsChanged()
    return { ok: true }
  } catch {
    return {
      ok: false,
      code: 'STORAGE_WRITE_FAILED',
      message: 'Could not update browser storage.',
    }
  }
}

export function clearAllSessions(
  storage: StorageLike | null = getDefaultStorage(),
): StorageWriteResult {
  if (!storage) {
    return {
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      message: 'Browser storage is unavailable.',
    }
  }

  try {
    storage.removeItem(SESSIONS_STORAGE_KEY)
    notifySessionsChanged()
    return { ok: true }
  } catch {
    return {
      ok: false,
      code: 'STORAGE_WRITE_FAILED',
      message: 'Could not clear browser storage.',
    }
  }
}
