/**
 * BrainDump — a single saved thought session.
 * "prototype" drafts are session-only and never persisted.
 */
export interface BrainDump {
  id: string
  title: string
  /** One-line summary or preview shown in list and detail views */
  summary: string
  /** Full raw brain dump text */
  excerpt: string
  /** Optional organized thought items extracted from the dump */
  organizedThoughts?: string[]
  /** ISO date string */
  savedAt: string
  /** Approximate count of distinct thoughts identified */
  thoughtCount?: number
  /** 'sample' = mock seed data  |  'prototype' = session-only draft */
  kind: 'sample' | 'prototype'
}
