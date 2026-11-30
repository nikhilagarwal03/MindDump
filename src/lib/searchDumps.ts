import type { BrainDump } from '../types/dump'

export type MatchSource = 'title' | 'summary' | 'transcript' | 'thought'

export interface SearchResult {
  entry: BrainDump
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
 * Simple case-insensitive partial text search across title, summary,
 * original transcript, and organized thoughts. Results are returned
 * in chronological order (newest first).
 */
export function searchDumps(entries: BrainDump[], rawQuery: string): SearchResult[] {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return []

  const sorted = [...entries].sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
  )

  const results: SearchResult[] = []

  for (const entry of sorted) {
    const inTitle = entry.title.toLowerCase().includes(query)
    const inSummary = entry.summary.toLowerCase().includes(query)
    const matchedThought = entry.organizedThoughts?.find((t) =>
      t.toLowerCase().includes(query),
    )
    const inTranscript = entry.excerpt.toLowerCase().includes(query)

    if (!inTitle && !inSummary && !matchedThought && !inTranscript) {
      continue
    }

    if (inTitle) {
      results.push({ entry, preview: entry.summary, matchSource: 'title' })
    } else if (inSummary) {
      results.push({ entry, preview: entry.summary, matchSource: 'summary' })
    } else if (matchedThought) {
      results.push({ entry, preview: matchedThought, matchSource: 'thought' })
    } else {
      results.push({
        entry,
        preview: buildTranscriptSnippet(entry.excerpt, query),
        matchSource: 'transcript',
      })
    }
  }

  return results
}

