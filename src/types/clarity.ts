export type ThoughtCategory =
  | 'Tasks'
  | 'Goals'
  | 'Ideas'
  | 'Reminders'
  | 'Concerns'
  | 'Reflections'

export interface ThoughtGroup {
  category: ThoughtCategory
  items: string[]
}

export interface FocusItem {
  title: string
  reason: string
}

export interface ClarityResult {
  summary: {
    headline: string
    supporting: string
  }
  thoughts: ThoughtGroup[]
  focus: FocusItem[]
}

