import type { ListenShortcut } from '../types/listen'

/**
 * Fallback Quick Picks when the Listen home API is slow or unavailable.
 * Paths match the live Listen CMS shortcuts used in production.
 */
export const DEFAULT_LISTEN_QUICK_PICKS: ListenShortcut[] = [
  {
    id: 'emergency',
    type: 'pack',
    title: 'Emergency',
    path: '/packs/rzU7Oy2fxijy4f9n',
    icon: 'solidRoundedHealtcare',
    isHighlighted: false,
  },
  {
    id: 'your-daily',
    type: 'track',
    title: 'Your Daily',
    path: '/tracks/BmTFAyYt8jVMievZ',
    icon: 'solidRoundedSun01',
    isHighlighted: false,
  },
  {
    id: 'challenges',
    type: 'pack',
    title: 'Challenges',
    path: '/packs/AKpAVFlZMbzJngDI',
    icon: 'solidRoundedMedal06',
    isHighlighted: false,
  },
  {
    id: 'sleep',
    type: 'pack',
    title: 'Sleep',
    path: '/packs/2adEdsVRJwmU27G8',
    icon: 'solidRoundedSleeping',
    isHighlighted: false,
  },
  {
    id: 'timer',
    type: 'track',
    title: 'Timer',
    path: '/tracks/Hdu7YtWSmHtU4bDh',
    icon: 'solidRoundedTime01',
    isHighlighted: false,
  },
  {
    id: 'course',
    type: 'pack',
    title: 'Course',
    path: '/packs/qmHH9HMaRXwhzoHr',
    icon: 'solidRoundedBook02',
    isHighlighted: false,
  },
  {
    id: 'downloads',
    type: 'flow',
    title: 'Downloads',
    path: 'downloads',
    icon: 'solidRoundedDownloadSquare02',
    isHighlighted: false,
  },
  {
    id: 'favorites',
    type: 'pack',
    title: 'Favorites',
    path: '/packs/favorites',
    icon: 'solidRoundedStar',
    isHighlighted: false,
  },
]

/** Preferred display order for Quick Picks (Emergency first). */
export const LISTEN_QUICK_PICK_ORDER = [
  'emergency',
  'your daily',
  'daily',
  'challenges',
  'sleep',
  'timer',
  'course',
  'downloads',
  'favorites',
] as const

const UTILITY_ORDER = ['sleep', 'timer', 'challenges', 'course', 'downloads', 'favorites'] as const

/** Stable CMS pack/track ids so Challenges and Course never collide. */
const UTILITY_CANONICAL_IDS: Record<(typeof UTILITY_ORDER)[number], string> = {
  sleep: '2adEdsVRJwmU27G8',
  timer: 'Hdu7YtWSmHtU4bDh',
  challenges: 'AKpAVFlZMbzJngDI',
  course: 'qmHH9HMaRXwhzoHr',
  downloads: 'downloads',
  favorites: 'favorites',
}

function haystack(shortcut: ListenShortcut): string {
  return `${shortcut.title ?? ''} ${shortcut.path ?? ''} ${shortcut.id ?? ''}`.trim().toLowerCase()
}

function pickRank(shortcut: ListenShortcut): number {
  const hay = haystack(shortcut)
  for (let i = 0; i < LISTEN_QUICK_PICK_ORDER.length; i++) {
    if (hay.includes(LISTEN_QUICK_PICK_ORDER[i])) {
      return i
    }
  }
  return LISTEN_QUICK_PICK_ORDER.length + 50
}

function findByKeys(list: ListenShortcut[], keys: readonly string[]): ListenShortcut | undefined {
  return list.find((s) => {
    const hay = haystack(s)
    return keys.some((k) => hay.includes(k))
  })
}

function findUtilityShortcut(
  list: ListenShortcut[],
  key: (typeof UTILITY_ORDER)[number],
  used: Set<string>
): ListenShortcut | undefined {
  const canonicalId = UTILITY_CANONICAL_IDS[key]
  const byCanonical = list.find((s) => {
    if (!s.id || used.has(s.id)) {
      return false
    }
    const hay = haystack(s)
    return hay.includes(canonicalId.toLowerCase()) || s.id === canonicalId
  })
  if (byCanonical) {
    return byCanonical
  }

  const byLabel = list.find((s) => {
    if (!s.id || used.has(s.id)) {
      return false
    }
    const hay = haystack(s)
    if (!hay.includes(key)) {
      return false
    }
    if (key === 'challenges' && hay.includes('course') && !hay.includes('challenge')) {
      return false
    }
    if (key === 'course' && hay.includes('challenge') && !/course/.test(hay)) {
      return false
    }
    return true
  })
  if (byLabel) {
    return byLabel
  }

  return DEFAULT_LISTEN_QUICK_PICKS.find((s) => s.id === key || haystack(s).includes(key))
}

/** Sort CMS shortcuts into the preferred hub order; fall back to defaults when empty. */
export function resolveListenQuickPicks(
  apiShortcuts: ListenShortcut[] | null | undefined
): ListenShortcut[] {
  const source =
    !apiShortcuts || apiShortcuts.length === 0
      ? [...DEFAULT_LISTEN_QUICK_PICKS]
      : [...apiShortcuts].sort((a, b) => pickRank(a) - pickRank(b))

  return source.map((s) => ({ ...s, isHighlighted: false }))
}

export type ListenToolsSplit = {
  emergency: ListenShortcut
  daily: ListenShortcut
  utilities: ListenShortcut[]
}

/** Split resolved shortcuts into Need now (2) + Utilities (6) for the production tools UI. */
export function splitListenTools(shortcuts: ListenShortcut[]): ListenToolsSplit {
  const list =
    shortcuts.length > 0 ? shortcuts : resolveListenQuickPicks(DEFAULT_LISTEN_QUICK_PICKS)

  const emergency =
    findByKeys(list, ['emergency']) ?? DEFAULT_LISTEN_QUICK_PICKS.find((s) => s.id === 'emergency')!

  const daily =
    findByKeys(list, ['your daily', 'daily']) ??
    DEFAULT_LISTEN_QUICK_PICKS.find((s) => s.id === 'your-daily')!

  const used = new Set<string>()
  if (emergency.id) {
    used.add(emergency.id)
  }
  if (daily.id) {
    used.add(daily.id)
  }
  const utilities: ListenShortcut[] = []

  for (const key of UTILITY_ORDER) {
    const match = findUtilityShortcut(list, key, used)
    const fallback = DEFAULT_LISTEN_QUICK_PICKS.find((s) => s.id === key)!
    // Always keep canonical path/type for pack tools so Challenges ≠ Course.
    const resolved: ListenShortcut = match
      ? {
          ...match,
          path: fallback.path,
          type: fallback.type,
          title: match.title?.trim() ? match.title : fallback.title,
        }
      : fallback

    if (!resolved.id || !used.has(resolved.id)) {
      utilities.push(resolved)
      if (resolved.id) {
        used.add(resolved.id)
      }
    } else if (!utilities.some((u) => u.path === fallback.path)) {
      utilities.push({ ...fallback, id: `${fallback.id}-canonical` })
    }
  }

  return { emergency, daily, utilities: utilities.slice(0, 6) }
}
