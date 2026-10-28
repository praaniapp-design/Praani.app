/**
 * Single reset picker — time block hero + alts, intent chips, related-after-outcome.
 * Replaces pickMoment/ranker on the Moment screen. Pure: no I/O.
 */
import {
  CHIP_PRIORITY,
  INTENT_CHIPS,
  BREATHER_ID,
  QUICK_RESET_ID,
  RESETS,
  RESET_BY_ID,
  RETIRED_IDS,
  type IntentChip,
  type IntentId,
  type ResetTrack,
  type TimeBlock,
} from '../content/resets'

export function timeBlockFor(d: Date): TimeBlock {
  const h = d.getHours()
  if (h >= 5 && h < 11) {
    return 'morning'
  }
  if (h >= 11 && h < 14) {
    return 'midday'
  }
  if (h >= 14 && h < 17) {
    return 'afternoon'
  }
  if (h >= 17 && h < 21) {
    return 'evening'
  }
  return 'night'
}

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

/** Weekly window check, local time. "sun17-mon11" = Sunday 17:00 up to (not incl.) Monday 11:00. */
export function inWindow(win: string, now: Date): boolean {
  if (!win) {
    return true
  }
  const m = /^([a-z]{3})(\d{1,2})-([a-z]{3})(\d{1,2})$/.exec(win)
  if (!m) {
    return true
  }
  const at = (d: string, h: string) => DAYS.indexOf(d) * 24 + Number(h)
  const from = at(m[1], m[2])
  const to = at(m[3], m[4])
  const t = now.getDay() * 24 + now.getHours() + now.getMinutes() / 60
  return from <= to ? t >= from && t < to : t >= from || t < to
}

/** False when a time-locked track is outside its blocks, or a windowed track (Monday Dread) is outside its window. */
export function availableAt(
  t: Pick<ResetTrack, 'time_locked' | 'time_blocks'> & { window?: string },
  now: Date
): boolean {
  if (t.window && !inWindow(t.window, now)) {
    return false
  }
  return !t.time_locked || t.time_blocks.includes(timeBlockFor(now))
}

/** 1..366, local calendar day. */
export function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 1)
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  return Math.round((day.getTime() - start.getTime()) / 86400000) + 1
}

export type HeroSlot = 'a' | 'b' | 'weekly'
export interface SlotHeroes {
  a: ResetTrack
  b?: ResetTrack
}

/** Slot heroes come from CSV flags (is_hero = A, hero_b = B) — no track ids hard-coded here. */
export function slotHeroes(block: TimeBlock, tracks: ResetTrack[] = RESETS): SlotHeroes {
  const first = (t: ResetTrack) => t.time_blocks[0] === block
  const a =
    tracks.find((t) => t.is_hero && first(t)) ??
    tracks.find((t) => t.time_blocks.includes(block)) ??
    tracks[0]
  const b = tracks.find((t) => t.hero_b && first(t) && t.id !== a.id)
  return { a, b }
}

/** Today's hero for a slot: A on even days of the year, B on odd (when the slot has a B). */
export function dailyHero(
  block: TimeBlock,
  now: Date,
  tracks: ResetTrack[] = RESETS
): { track: ResetTrack; slot: HeroSlot } {
  const { a, b } = slotHeroes(block, tracks)
  return b && dayOfYear(now) % 2 === 1 ? { track: b, slot: 'b' } : { track: a, slot: 'a' }
}

/** Windowed weekly tracks that are open right now (Monday Dread on Sun 17:00 – Mon 11:00). */
export function weeklyTracks(now: Date, tracks: ResetTrack[] = RESETS): ResetTrack[] {
  return tracks.filter((t) => t.window && inWindow(t.window, now))
}

/**
 * Ordered candidates for a block at `now`: today's hero, the other slot hero, then alts in manifest order.
 * Weekly override: on Monday morning an open windowed track (Monday Dread) is the hero; at other open
 * times (Sunday evening / night, Monday early hours) it is alt #1.
 */
export function blockTracks(
  block: TimeBlock,
  tracks: ResetTrack[] = RESETS,
  now: Date = new Date()
): ResetTrack[] {
  const day = dailyHero(block, now, tracks).track
  const { a, b } = slotHeroes(block, tracks)
  const other = day.id === a.id ? b : a
  const heroes = [day, other].filter(Boolean) as ResetTrack[]
  const alts = tracks.filter(
    (t) => t.time_blocks.includes(block) && !heroes.includes(t) && availableAt(t, now)
  )
  const weekly = weeklyTracks(now, tracks).filter((t) => !heroes.includes(t) && !alts.includes(t))
  if (weekly.length && block === 'morning' && now.getDay() === 1) {
    return [...weekly, ...heroes, ...alts]
  }
  return [heroes[0], ...weekly, ...heroes.slice(1), ...alts]
}

export interface ResetPick {
  block: TimeBlock
  hero: ResetTrack
  alts: ResetTrack[]
  quick: ResetTrack
  /** Which hero is showing: slot A, slot B, or the weekly override. */
  slot: HeroSlot
  /** True when today's hero was already done today and the next one was promoted. */
  promoted: boolean
}

export function quickReset(tracks: ResetTrack[] = RESETS): ResetTrack {
  return (
    tracks.find((t) => t.id === QUICK_RESET_ID) ??
    RESET_BY_ID[QUICK_RESET_ID] ??
    tracks.find((t) => t.id === BREATHER_ID) ??
    RESET_BY_ID[BREATHER_ID]
  )
}

/**
 * Anti-repeat: if today's hero was completed today, promote the next not-done candidate
 * (the other slot hero first). Max 2 alts. If everything in the block is done, keep the order.
 */
export function pickReset(
  now: Date,
  doneToday: ReadonlySet<string> = new Set(),
  tracks: ResetTrack[] = RESETS
): ResetPick {
  const block = timeBlockFor(now)
  const quick = quickReset(tracks)
  const ordered = blockTracks(block, tracks, now).filter((t) => t.id !== quick?.id)
  const fresh = ordered.filter((t) => !doneToday.has(t.id))
  const seq = fresh.length ? [...fresh, ...ordered.filter((t) => doneToday.has(t.id))] : ordered
  const hero = seq[0]
  const { a, b } = slotHeroes(block, tracks)
  const slot: HeroSlot = hero.window
    ? 'weekly'
    : hero.id === b?.id
    ? 'b'
    : hero.id === a.id
    ? 'a'
    : 'a'
  return {
    block,
    hero,
    alts: seq.slice(1, 3),
    quick,
    slot,
    promoted: hero.id !== ordered[0]?.id,
  }
}

/**
 * Among equally-matched tracks (manifest order = primary first), prefer one not played today and not the
 * last played, so second tracks for a situation actually get heard. First use → the primary track.
 */
export function preferFresh<T extends { id: string }>(
  matches: T[],
  doneToday: ReadonlySet<string> = new Set(),
  lastPlayed?: string
): T | null {
  if (!matches.length) {
    return null
  }
  return (
    matches.find((t) => !doneToday.has(t.id) && t.id !== lastPlayed) ??
    matches.find((t) => t.id !== lastPlayed) ??
    matches[0]
  )
}

/** Resolve a chip to its track. Can't switch off is time-aware (before 21:00 → End of the Day). */
export function trackForIntent(
  intent: IntentId,
  now: Date,
  tracks: ResetTrack[] = RESETS,
  doneToday: ReadonlySet<string> = new Set(),
  lastPlayed?: string
): ResetTrack | null {
  let matches = tracks.filter(
    (t) => !RETIRED_IDS.has(t.id) && t.intents.includes(intent) && availableAt(t, now)
  )
  if (!matches.length) {
    return null
  }
  if (intent === 'cant_switch_off') {
    const h = now.getHours()
    const night = h >= 21 || h < 5
    const want = night ? 'the-day-is-over' : 'end-of-the-day-leave-work-where-it-is'
    matches = [...matches.filter((t) => t.id === want), ...matches.filter((t) => t.id !== want)]
  }
  return preferFresh(matches, doneToday, lastPlayed)
}

/** Chips that currently map to a track — unmapped chips auto-hide. */
export function availableChips(now: Date, tracks: ResetTrack[] = RESETS): IntentChip[] {
  const pri = CHIP_PRIORITY[timeBlockFor(now)]
  const rank = (c: IntentChip) => {
    const i = pri.indexOf(c.id)
    return i < 0 ? 100 + INTENT_CHIPS.indexOf(c) : i
  }
  return INTENT_CHIPS.filter((c) => trackForIntent(c.id, now, tracks) !== null).sort(
    (a, b) => rank(a) - rank(b)
  )
}

/** After "About the same": next related not done today (and not the one just played). */
export function nextRelated(
  justPlayed: string,
  doneToday: ReadonlySet<string> = new Set(),
  tracks: ResetTrack[] = RESETS,
  now: Date = new Date()
): ResetTrack {
  const byId = Object.fromEntries(tracks.map((t) => [t.id, t]))
  const rel = (byId[justPlayed]?.related ?? [])
    .map((id) => byId[id])
    .filter((t) => t && availableAt(t, now)) as ResetTrack[]
  const pick =
    rel.find((t) => t.id !== justPlayed && !doneToday.has(t.id)) ??
    rel.find((t) => t.id !== justPlayed)
  if (pick) {
    return pick
  }
  return byId[QUICK_RESET_ID] ?? byId[BREATHER_ID] ?? tracks[0]
}
