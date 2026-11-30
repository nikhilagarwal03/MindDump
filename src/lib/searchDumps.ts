import type { SavedSession } from '../types/session.ts'

export type MatchSource =
  | 'summary'
  | 'category'
  | 'item'
  | 'focus'
  | 'transcript'

export interface SessionSearchResult {
  session: SavedSession
  preview: string
  matchSource: MatchSource
}

/**
 * Extract a readable snippet around the first occurrence of `query` in `text`.
 */
function buildTranscriptSnippet(text: string, query: string): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  const idx = normalized.toLowerCase().indexOf(query)
  if (idx === -1) return normalized

  const radius = 55
  const start = Math.max(0, idx - radius)
  const end = Math.min(normalized.length, idx + query.length + radius)

  const prefix = start > 0 ? '…' : ''
  const suffix = end < normalized.length ? '…' : ''
  return `${prefix}${normalized.slice(start, end).trim()}${suffix}`
}

/**
 * Case-insensitive partial keyword search across saved MindDump sessions.
 * Searches summary, category titles, category items, focus suggestions,
 * and originalText (never searching internal IDs or timestamps).
 * Returns unique matching sessions ordered newest first.
 */
export function searchSessions(
  sessions: SavedSession[],
  rawQuery: string,
): SessionSearchResult[] {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return []

  const sorted = [...sessions].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  )

  const results: SessionSearchResult[] = []

  for (const session of sorted) {
    const inSummary = session.summary.toLowerCase().includes(query)
    if (inSummary) {
      results.push({
        session,
        preview: buildTranscriptSnippet(session.originalText, query),
        matchSource: 'summary',
      })
      continue
    }

    const matchedCategory = session.categories.find((cat) =>
      cat.title.toLowerCase().includes(query),
    )
    if (matchedCategory) {
      results.push({
        session,
        preview: `${matchedCategory.title}: ${matchedCategory.items.slice(0, 2).join(' · ')}`,
        matchSource: 'category',
      })
      continue
    }

    let matchedCategoryItem: { title: string; item: string } | null = null
    for (const cat of session.categories) {
      const foundItem = cat.items.find((item) =>
        item.toLowerCase().includes(query),
      )
      if (foundItem) {
        matchedCategoryItem = { title: cat.title, item: foundItem }
        break
      }
    }
    if (matchedCategoryItem) {
      results.push({
        session,
        preview: `${matchedCategoryItem.title} — ${matchedCategoryItem.item}`,
        matchSource: 'item',
      })
      continue
    }

    const matchedFocus = session.focus.find((item) =>
      item.toLowerCase().includes(query),
    )
    if (matchedFocus) {
      results.push({
        session,
        preview: matchedFocus,
        matchSource: 'focus',
      })
      continue
    }

    if (session.originalText.toLowerCase().includes(query)) {
      results.push({
        session,
        preview: buildTranscriptSnippet(session.originalText, query),
        matchSource: 'transcript',
      })
    }
  }

  return results
}
