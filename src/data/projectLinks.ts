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
    url: null,
  },
  {
    key: 'youtube',
    label: 'YouTube Demo',
    description: 'Watch MindDump in action',
    url: null,
  },
  {
    key: 'pitchDeck',
    label: 'Pitch Deck',
    description: 'The idea, problem, and vision',
    url: null,
  },
]

export const PROJECT_METADATA = {
  status: 'Beta',
  stage: 'MVP',
  version: 'v0.1.0',
} as const

