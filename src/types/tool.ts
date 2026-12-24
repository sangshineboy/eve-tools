export type CategoryId =
  | 'market'
  | 'fitting'
  | 'industry'
  | 'maps'
  | 'combat'
  | 'character'
  | 'wiki'
  | 'official'
  | 'community'

export type ServerScope = 'all' | 'tq' | 'cn'

export type ToolLanguage = 'zh' | 'en' | 'bilingual'

export type ToolPlatform = 'web' | 'desktop' | 'plugin'

export interface ToolCategory {
  id: CategoryId
  name: string
  shortName: string
  description: string
  icon: string
  accentClass: string
}

export interface EveTool {
  id: string
  name: string
  enName?: string
  url: string
  backupUrls?: { label: string; url: string }[]
  category: CategoryId
  description: string
  detail?: string
  tips?: string
  riskBadge?: string
  riskWarning?: string
  server: ServerScope
  serverNote?: string
  language: ToolLanguage
  platform: ToolPlatform
  tags: string[]
  keywords?: string[]
  requiresEsi?: boolean
  openSource?: boolean
  featured?: boolean
  iconUrl?: string
  iconColor?: string
  shortCode?: string
  isCustom?: boolean
  createdAt?: number
  verifiedAt?: string
}

export type SiteAvailability = 'up' | 'down' | 'unknown'

export type ChinaDirectStatus = 'direct' | 'slow' | 'proxy' | 'unknown'

export interface SiteHealthItem {
  available: SiteAvailability
  chinaDirect: ChinaDirectStatus
  statusCode?: number
  latencyMs?: number
  checkedAt?: string
}

export interface SiteHealthReport {
  generatedAt: string
  source: 'baseline' | 'cn-server' | 'global' | 'merged'
  items: Record<string, SiteHealthItem>
}

export type QuickFilterMode =
  | 'all'
  | 'zh'
  | 'desktop'
  | 'opensource'
  | 'featured'
  | 'direct'
  | 'slow'
  | 'proxy'
  | 'available'

export type ViewDensity = 'comfortable' | 'compact'

export type ThemeMode = 'dark' | 'light'

export interface RecentVisit {
  toolId: string
  visitedAt: number
  count: number
}

export interface BackupPayload {
  version: number
  exportedAt: string
  favorites: string[]
  recents: RecentVisit[]
  customTools: EveTool[]
}
