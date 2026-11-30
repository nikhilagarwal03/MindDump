import type { UntangleResult } from './ai.ts'

/**
 * A completed, validated MindDump session persisted in LocalStorage.
 * Intentionally excludes API keys, raw provider payloads, and audio.
 */
export interface SavedSession extends UntangleResult {
  id: string
  createdAt: string
}
