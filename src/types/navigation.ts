/**
 * The set of top-level pages available in the application.
 * Used as the router's "path" equivalent.
 */
export type Page = 'today' | 'review' | 'results' | 'history' | 'search' | 'settings' | 'about'

export interface NavItem {
  page: Page
  label: string
  /** Lucide icon component name — imported directly in Sidebar */
  iconName: string
}

