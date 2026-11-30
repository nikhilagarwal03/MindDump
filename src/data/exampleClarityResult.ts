import type { ClarityResult } from '../types/clarity'

/**
 * Predefined fictional Clarity Results used strictly for the Phase 3.4 UI prototype.
 * Completely independent from the user's live transcript input.
 */
export const EXAMPLE_CLARITY_RESULT: ClarityResult = {
  summary: {
    headline:
      'Your project, career plans and a new business idea are all competing for attention.',
    supporting:
      "You have a near-term project to finish, a habit you'd like to rebuild, applications to begin, and an idea worth exploring.",
  },
  thoughts: [
    {
      category: 'Tasks',
      items: ['Finish mini project by Friday'],
    },
    {
      category: 'Goals',
      items: ['Get back to Java practice', 'Start internship applications'],
    },
    {
      category: 'Ideas',
      items: ['Build websites for local businesses'],
    },
    {
      category: 'Reminders',
      items: ['Call home tonight'],
    },
  ],
  focus: [
    {
      title: 'Finish the mini project first.',
      reason:
        "It's the only item you mentioned with a specific deadline. The rest can stay here for now.",
    },
  ],
}

