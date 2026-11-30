import type { LanguageOption } from '../lib/language.js'

export const THOUGHT_CATEGORY_TYPES = [
  'task',
  'reminder',
  'idea',
  'goal',
  'concern',
  'reflection',
  'other',
] as const

export type ThoughtCategoryType = (typeof THOUGHT_CATEGORY_TYPES)[number]

export interface UntangleCategory {
  type: ThoughtCategoryType
  title: string
  items: string[]
}

export interface UntangleResult {
  summary: string
  categories: UntangleCategory[]
  focus: string[]
  originalText: string
}

export interface UntangleRequest {
  transcript: string
  language?: LanguageOption
}

export interface UntangleApiError {
  error: {
    code: string
    message: string
  }
}
