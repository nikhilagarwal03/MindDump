/**
 * Strictly dev-only (?demo=1) helper for demonstrating the voice capture
 * and transcript streaming flow without a physical microphone.
 * Excluded from production builds via `import.meta.env.DEV`.
 */

export const DEMO_TRANSCRIPT =
  "Okay so I need to email Priya about the invoice, and I keep forgetting to book the dentist, and I'm worried about Friday's presentation, and also what should we eat tonight."

export function isDevDemoActive(): boolean {
  if (!import.meta.env.DEV) return false
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('demo') === '1'
}
