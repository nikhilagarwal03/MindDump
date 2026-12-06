export type ProjectLinkKey = 'github' | 'youtube' | 'pitchDeck'

export interface ProjectLinkConfig {
  key: ProjectLinkKey
  label: string
  description: string
  /**
   * Set to a valid URL (e.g. "https://github.com/...") when available.
   * When null, the UI displays a "Coming soon" state without navigating.
   */
  url: string | null
}

export const PROJECT_LINKS: ProjectLinkConfig[] = [
  {
    key: 'github',
    label: 'GitHub Repository',
    description: 'Source code and development',
    url: 'https://github.com/nikhilagarwal03/MindDump',
  },
  {
    key: 'youtube',
    label: 'YouTube Demo',
    description: 'Watch MindDump in action',
    url: 'https://youtu.be/M4uS-3uw9Zk',
  },
  {
    key: 'pitchDeck',
    label: 'Pitch Deck',
    description: 'The idea, problem, and vision',
    url: '/MindDump-Pitch-Deck.pdf',
  },
]

export const PROJECT_METADATA = {
  status: 'Beta',
  stage: 'MVP',
  version: 'v0.1.0',
} as const

