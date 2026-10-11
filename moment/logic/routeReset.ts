/**
 * Single reset picker — time block hero + alts, intent chips, related-after-outcome.
 * Replaces pickMoment/ranker on the Moment screen. Pure: no I/O.
 */
import {
  CHIP_PRIORITY,
  INTENT_CHIPS,
  QUICK_RESET_ID,
  RESETS,
  RESET_BY_ID,
  type IntentChip,
  type IntentId,
  type ResetTrack,
  type TimeBlock,
} from '../content/resets'

export function timeBlockFor(d: Date): TimeBlock {
  const h = d.getHours()
  if (h >= 5 && h < 11) return 'morning'
  if (h >= 11 && h < 14) return 'midday'
  if (h >= 14 && h < 17) return 'afternoon'
  if (h >= 17 && h < 21) return 'evening'
  return 'night'
}

/** False when a time-locked track ("Start Your Day…") is outside its time blocks. */
export function availableAt(t: Pick<ResetTrack, 'time_locked' | 'time_blocks'>, now: Date): boolean {
  return !t.time_locked || t.time_blocks.includes(timeBlockFor(now))
}

/** Ordered candidates for a block: hero first, then alts in manifest order. */
export function blockTracks(block: TimeBlock, tracks: ResetTrack[] = RESETS): ResetTrack[] {
  const inBlock = tracks.filter((t) => t.time_blocks.includes(block))
  const hero = inBlock.filter((t) => t.is_hero && t.time_blocks[0] === block)
  const alts = inBlock.filter((t) => !hero.includes(t))
  return [...hero, ...alts]
}

export interface ResetPick {
  block: TimeBlock
  hero: ResetTrack
  alts: ResetTrack[]
  quick: ResetTrack
  /** True when the slot hero was already done today and an alt was promoted. */
  promoted: boolean
}

/**
 * Anti-repeat: if hero completed today, promote the next not-done alt.
 * Max 2 alts. If everything in the block is done, keep original order.
 */
export function pickReset(
  now: Date,
  doneToday: ReadonlySet<string> = new Set(),
  tracks: ResetTrack[] = RESETS
): ResetPick {
  const block = timeBlockFor(now)
  const ordered = blockTracks(block, tracks)
  const fresh = ordered.filter((t) => !doneToday.has(t.id))
  const seq = fresh.length ? [...fresh, ...ordered.filter((t) => doneToday.has(t.id))] : ordered
  const hero = seq[0]
  const quick = tracks.find((t) => t.id === QUICK_RESET_ID) ?? RESET_BY_ID[QUICK_RESET_ID]
  return {
    block,
    hero,
    alts: seq.slice(1, 3),
    quick,
    promoted: hero.id !== ordered[0]?.id,
  }
}

/** Resolve a chip to its track. Can't switch off is time-aware (before 21:00 → End of the Day). */
export function trackForIntent(
  intent: IntentId,
  now: Date,
  tracks: ResetTrack[] = RESETS
): ResetTrack | null {
  const matches = tracks.filter((t) => t.intents.includes(intent) && availableAt(t, now))
  if (!matches.length) return null
  if (intent === 'cant_switch_off') {
    const h = now.getHours()
    const night = h >= 21 || h < 5
    const want = night ? 'the-day-is-over' : 'end-of-the-day-leave-work-where-it-is'
    return matches.find((t) => t.id === want) ?? matches[0]
  }
  return matches[0]
}

/** Chips that currently map to a track — unmapped chips auto-hide. */
export function availableChips(now: Date, tracks: ResetTrack[] = RESETS): IntentChip[] {
  const pri = CHIP_PRIORITY[timeBlockFor(now)]
  const rank = (c: IntentChip) => { const i = pri.indexOf(c.id); return i < 0 ? 100 + INTENT_CHIPS.indexOf(c) : i }
  return INTENT_CHIPS.filter((c) => trackForIntent(c.id, now, tracks) !== null).sort((a, b) => rank(a) - rank(b))
}

/** After "About the same": next related not done today (and not the one just played). */
export function nextRelated(
  justPlayed: string,
  doneToday: ReadonlySet<string> = new Set(),
  tracks: ResetTrack[] = RESETS,
  now: Date = new Date()
): ResetTrack {
  const byId = Object.fromEntries(tracks.map((t) => [t.id, t]))
  const rel = (byId[justPlayed]?.related ?? []).map((id) => byId[id]).filter((t) => t && availableAt(t, now)) as ResetTrack[]
  const pick =
    rel.find((t) => t.id !== justPlayed && !doneToday.has(t.id)) ??
    rel.find((t) => t.id !== justPlayed)
  if (pick) return pick
  return byId[QUICK_RESET_ID] ?? tracks[0]
}
