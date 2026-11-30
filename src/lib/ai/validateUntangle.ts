import { THOUGHT_CATEGORY_TYPES } from '../../types/ai.ts'
import type {
  ThoughtCategoryType,
  UntangleCategory,
  UntangleRequest,
  UntangleResult,
} from '../../types/ai.ts'

export const MAX_TRANSCRIPT_CHARS = 15_000

const VALID_LANGUAGES = new Set(['english', 'hindi', 'hinglish'])
const VALID_CATEGORY_TYPES = new Set<string>(THOUGHT_CATEGORY_TYPES)

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Validate an incoming /api/untangle request body.
 * Rejects missing, empty, whitespace-only, or oversized transcripts.
 */
export function validateUntangleRequest(
  body: unknown,
): ValidationResult<UntangleRequest> {
  if (!isRecord(body)) {
    return {
      ok: false,
      code: 'INVALID_REQUEST',
      message: 'Request body must be a JSON object.',
    }
  }

  const { transcript, language } = body

  if (typeof transcript !== 'string') {
    return {
      ok: false,
      code: 'MISSING_TRANSCRIPT',
      message: 'A transcript string is required.',
    }
  }

  if (transcript.trim().length === 0) {
    return {
      ok: false,
      code: 'EMPTY_TRANSCRIPT',
      message: 'Transcript cannot be empty.',
    }
  }

  if (transcript.length > MAX_TRANSCRIPT_CHARS) {
    return {
      ok: false,
      code: 'TRANSCRIPT_TOO_LONG',
      message: `Transcript exceeds the ${MAX_TRANSCRIPT_CHARS.toLocaleString()} character limit.`,
    }
  }

  if (language !== undefined) {
    if (typeof language !== 'string' || !VALID_LANGUAGES.has(language)) {
      return {
        ok: false,
        code: 'INVALID_LANGUAGE',
        message: 'Unsupported language preference.',
      }
    }
  }

  return {
    ok: true,
    data: {
      transcript,
      language: language as UntangleRequest['language'],
    },
  }
}

/**
 * Validate and normalize structured AI output against MindDump's schema.
 * Rejects malformed objects instead of silently coercing invalid data,
 * removes empty string items/categories, and preserves originalText.
 */
export function validateUntangleResponse(
  raw: unknown,
  originalText: string,
): ValidationResult<UntangleResult> {
  if (!isRecord(raw)) {
    return {
      ok: false,
      code: 'INVALID_AI_RESPONSE',
      message: 'AI response must be a JSON object.',
    }
  }

  // 1. Summary
  if (typeof raw.summary !== 'string' || raw.summary.trim().length === 0) {
    return {
      ok: false,
      code: 'INVALID_SUMMARY',
      message: 'AI response must include a non-empty summary string.',
    }
  }
  const summary = raw.summary.trim()

  // 2. Categories (missing/null treated as []; non-array rejected)
  const rawCategories = raw.categories ?? []
  if (!Array.isArray(rawCategories)) {
    return {
      ok: false,
      code: 'INVALID_CATEGORIES',
      message: 'AI response categories must be an array.',
    }
  }

  const categories: UntangleCategory[] = []
  for (const entry of rawCategories) {
    if (!isRecord(entry)) {
      return {
        ok: false,
        code: 'INVALID_CATEGORY_ENTRY',
        message: 'Each category must be an object.',
      }
    }

    if (
      typeof entry.type !== 'string' ||
      !VALID_CATEGORY_TYPES.has(entry.type)
    ) {
      return {
        ok: false,
        code: 'UNSUPPORTED_CATEGORY_TYPE',
        message: 'Category type is not supported.',
      }
    }

    if (typeof entry.title !== 'string' || entry.title.trim().length === 0) {
      return {
        ok: false,
        code: 'INVALID_CATEGORY_TITLE',
        message: 'Each category must have a non-empty title string.',
      }
    }

    if (!Array.isArray(entry.items)) {
      return {
        ok: false,
        code: 'INVALID_CATEGORY_ITEMS',
        message: 'Category items must be an array of strings.',
      }
    }

    const cleanedItems: string[] = []
    for (const item of entry.items) {
      if (typeof item !== 'string') {
        return {
          ok: false,
          code: 'INVALID_CATEGORY_ITEM',
          message: 'Every category item must be a string.',
        }
      }
      const trimmed = item.trim()
      if (trimmed.length > 0) {
        cleanedItems.push(trimmed)
      }
    }

    // Never emit empty categories
    if (cleanedItems.length > 0) {
      categories.push({
        type: entry.type as ThoughtCategoryType,
        title: entry.title.trim(),
        items: cleanedItems,
      })
    }
  }

  // 3. Focus (optional/null defaults to [], max 3 items)
  let focus: string[] = []
  if (raw.focus !== undefined && raw.focus !== null) {
    if (!Array.isArray(raw.focus)) {
      return {
        ok: false,
        code: 'INVALID_FOCUS',
        message: 'Focus must be an array of strings.',
      }
    }

    const cleanedFocus: string[] = []
    for (const item of raw.focus) {
      if (typeof item !== 'string') {
        return {
          ok: false,
          code: 'INVALID_FOCUS_ITEM',
          message: 'Every focus item must be a string.',
        }
      }
      const trimmed = item.trim()
      if (trimmed.length > 0) {
        cleanedFocus.push(trimmed)
      }
    }

    if (cleanedFocus.length > 3) {
      return {
        ok: false,
        code: 'TOO_MANY_FOCUS_ITEMS',
        message: 'Focus can contain at most 3 items.',
      }
    }

    focus = cleanedFocus
  }

  return {
    ok: true,
    data: {
      summary,
      categories,
      focus,
      originalText,
    },
  }
}
