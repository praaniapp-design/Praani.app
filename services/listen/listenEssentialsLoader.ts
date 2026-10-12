/**
 * "Listen" catalog — Praani's own guided resets (plus bundled Sound-tab ambient loops).
 *
 * The old Medito "essentials" sessions are gone. Every place that needs a listen slot
 * (Daily flow, Journey builder, reset stacks, Home quick start, recommendations) now gets
 * one of our bundled voice resets, played in Moment. Legacy essential-* ids that may still
 * sit in saved routines/journeys resolve through LEGACY_ESSENTIAL_TO_RESET.
 */
import ambientCatalog from '../../data/listen-essentials.json'
import { BREATHER_ID, RESETS, RESET_BY_ID, type ResetTrack } from '../../moment/content/resets'
import { TRACKS } from '../../moment/content/tracks.generated'
import { fmtDuration } from '../../moment/utils/duration'
import type {
  ListenEssentialAmbient,
  ListenEssentialCategory,
  ListenEssentialSession,
  ListenEssentialsCatalog,
} from '../../types/listenEssentials'
import { resolveListenMediaUrl } from './resolveListenMediaUrl'
import { SOUND_SCHEME, isSoundUrl } from '../sounds/soundLoops'

/** Pseudo-URL scheme for bundled resets (never fetched; played via Moment). */
export const RESET_AUDIO_SCHEME = 'praani-reset://'

/** Saved routines/journeys from older builds referenced Medito essentials — map them to our resets. */
export const LEGACY_ESSENTIAL_TO_RESET: Record<string, string> = {
  'essential-body-scan-3': BREATHER_ID,
  'essential-breathing-6': 'too-much-to-do',
  'essential-complete-19': 'the-day-is-over',
  'essential-after-slack': 'before-you-reply',
  'essential-eyes-soft': 'when-you-cant-focus',
  'essential-jaw-release': 'after-a-difficult-interaction',
  'essential-before-1on1': 'before-an-important-meeting',
  'essential-post-lunch': 'midday-reset-without-losing-momentum',
  'essential-between-reviews': 'when-you-feel-criticised',
  'essential-commute-wind': 'end-of-the-day-leave-work-where-it-is',
  'essential-desk-settle': 'start-your-day-with-clarity',
  'essential-open-office': 'when-you-cant-focus',
  'essential-end-of-day': 'end-of-the-day-leave-work-where-it-is',
  'essential-deep-restore': 'the-day-is-over',
}

/** Resolve any listen id (reset id or legacy essential-*) to a reset id. */
export function resolveResetId(id: string | null | undefined): string | null {
  if (!id) {
    return null
  }
  if (RESET_BY_ID[id]) {
    return id
  }
  const legacy = LEGACY_ESSENTIAL_TO_RESET[id]
  return legacy && RESET_BY_ID[legacy] ? legacy : null
}

export function isPlayableEssentialsAudioUrl(url: string | null | undefined): boolean {
  const u = (url ?? '').trim()
  if (u.startsWith(RESET_AUDIO_SCHEME)) {
    return true
  }
  if (u.startsWith(SOUND_SCHEME)) {
    return isSoundUrl(u)
  }
  if (!/^https:\/\//i.test(u)) {
    return false
  }
  return !/cdn\.heylinda\.com/i.test(u)
}

function categoryFor(t: ResetTrack): ListenEssentialCategory {
  if (t.id === BREATHER_ID) {
    return 'QuickReset'
  }
  const g = TRACKS.find((x) => x.id === t.id)?.explore_group
  if (g === 'life') {
    return 'Sleep'
  }
  if (g === 'mind') {
    return 'Stress'
  }
  return 'Focus'
}

function toSession(t: ResetTrack): ListenEssentialSession {
  return {
    id: t.id,
    fileId: t.id,
    title: t.title,
    subtitle: `Guided reset · ${fmtDuration(t.duration_sec)}`,
    category: categoryFor(t),
    durationMs: Math.round(t.duration_sec * 1000),
    durationLabel: fmtDuration(t.duration_sec),
    coverUrl: '',
    audioUrl: `${RESET_AUDIO_SCHEME}${t.id}`,
    guideName: null,
    hasBackgroundSound: false,
    isFree: true,
  }
}

function buildCatalog(): ListenEssentialsCatalog {
  const raw = ambientCatalog as {
    version: number
    updatedAt?: string
    ambient: ListenEssentialAmbient[]
  }
  const sessions = RESETS.map(toSession)
  const ambient = raw.ambient
    .map((a) => ({
      ...a,
      audioUrl: a.audioUrl.startsWith(SOUND_SCHEME)
        ? a.audioUrl
        : resolveListenMediaUrl(a.audioUrl),
    }))
    .filter((a) => isPlayableEssentialsAudioUrl(a.audioUrl))
  const present = new Set(sessions.map((s) => s.category))
  const order: ListenEssentialCategory[] = ['Focus', 'Stress', 'QuickReset', 'Sleep']
  return {
    version: raw.version,
    updatedAt: raw.updatedAt,
    categories: order.filter((c) => present.has(c)),
    sessions,
    ambient,
  }
}

let catalog: ListenEssentialsCatalog | null = null

export function getBundledEssentialsCatalog(): ListenEssentialsCatalog {
  if (!catalog) {
    catalog = buildCatalog()
  }
  return catalog
}

/** Kept async for callers; there is no remote catalog any more (no third-party streams). */
export async function loadListenEssentialsCatalog(): Promise<ListenEssentialsCatalog> {
  return getBundledEssentialsCatalog()
}

export function getEssentialSessionById(
  cat: ListenEssentialsCatalog,
  sessionId: string
): ListenEssentialSession | undefined {
  const id = resolveResetId(sessionId) ?? sessionId
  return cat.sessions.find((s) => s.id === id)
}

/** Shorthand: find a listen session by reset id or legacy essential id. */
export function findListenSession(
  sessionId: string | null | undefined
): ListenEssentialSession | undefined {
  return sessionId ? getEssentialSessionById(getBundledEssentialsCatalog(), sessionId) : undefined
}

export type ListenQuickIntent = 'calm' | 'focus' | 'sleep'

const QUICK_ENTRY_SESSION_IDS: Record<ListenQuickIntent, string> = {
  calm: BREATHER_ID,
  focus: 'when-you-cant-focus',
  sleep: 'the-day-is-over',
}

export function getQuickEntrySession(
  cat: ListenEssentialsCatalog,
  intent: ListenQuickIntent
): ListenEssentialSession | undefined {
  return getEssentialSessionById(cat, QUICK_ENTRY_SESSION_IDS[intent])
}

export function invalidateEssentialsCache(): void {
  catalog = null
}
