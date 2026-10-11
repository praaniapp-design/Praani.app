export type ListenEssentialCategory = 'QuickReset' | 'Focus' | 'Stress' | 'Sleep' | 'BodyScan'

export type ListenEssentialSession = {
  id: string
  fileId: string
  title: string
  subtitle: string
  category: ListenEssentialCategory
  durationMs: number
  durationLabel: string
  /** Full URL or path relative to Listen CDN */
  coverUrl: string
  /** Full URL or path relative to Listen CDN */
  audioUrl: string
  guideName?: string | null
  hasBackgroundSound: boolean
  isFree: boolean
}

export type ListenEssentialAmbient = {
  id: string
  title: string
  /** Full URL or path relative to Listen CDN */
  audioUrl: string
  durationMs?: number
}

export type ListenEssentialsCatalog = {
  version: number
  updatedAt?: string
  categories: ListenEssentialCategory[]
  sessions: ListenEssentialSession[]
  ambient: ListenEssentialAmbient[]
}

export const LISTEN_CATEGORY_LABELS: Record<ListenEssentialCategory, string> = {
  QuickReset: 'Quick reset',
  Focus: 'Work',
  Stress: 'Mind',
  Sleep: 'Letting the day go',
  BodyScan: 'Body',
}

/** Same order as Explore (Work · Mind · Life) — categories come from our reset groups. */
export const LISTEN_CATEGORY_DISPLAY_ORDER: ListenEssentialCategory[] = [
  'Focus',
  'Stress',
  'Sleep',
  'QuickReset',
]
