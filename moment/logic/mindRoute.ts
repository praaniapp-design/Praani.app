/**
 * Guided "What's on your mind?" routing — derives options from tags and scores tracks.
 * Score: primary situation 5 (secondary 3) · mood 3 · need 2.5 · time fit 0.5 · done today −2 · outcome history ±0.75.
 * Time-locked tracks ("Start Your Day…", "The Day Is Over"…) are removed entirely outside their time blocks.
 */
import { MIND_TAGS, NEEDS, SITUATIONS, type MindTags, type MoodId, type NeedId, type SituationId } from '../content/mind'
import { QUICK_RESET_ID, RESETS, type ResetTrack } from '../content/resets'
import { availableAt, pickReset, timeBlockFor } from './routeReset'
import type { ResetEntry } from '../state/resetStore'

export type Tagged = ResetTrack & MindTags
export function taggedTracks(tracks: ResetTrack[] = RESETS): Tagged[] {
  return tracks.filter((t) => MIND_TAGS[t.id]).map((t) => ({ ...t, ...MIND_TAGS[t.id] }))
}

/** Moods that skip "What's behind it?" and go straight to a reset. */
export const DIRECT_MOODS: ReadonlySet<MoodId> = new Set<MoodId>(['okay'])

/** Situations offered after a mood: only those with ≥1 track (playable now) tagged with both. */
export function situationsFor(mood: MoodId, tracks = taggedTracks(), now: Date = new Date()) {
  const live = tracks.filter((t) => availableAt(t, now))
  return SITUATIONS.filter((s) => live.some((t) => t.mood.includes(mood) && t.situation.includes(s.id)))
}

/** Needs offered after mood+situation: needs of tracks matching the situation (mood preferred). */
export function needsFor(mood: MoodId, situation: SituationId, tracks = taggedTracks(), now: Date = new Date()) {
  tracks = tracks.filter((t) => availableAt(t, now))
  const both = tracks.filter((t) => t.situation.includes(situation) && t.mood.includes(mood))
  const pool = both.length ? both : tracks.filter((t) => t.situation.includes(situation))
  return NEEDS.filter((n) => pool.some((t) => t.need.includes(n.id)))
}

export interface MindAnswers { mood: MoodId; situation?: SituationId; need?: NeedId }
export interface MindContext { now: Date; doneToday?: ReadonlySet<string>; log?: ResetEntry[] }

export function scoreTrack(t: Tagged, a: MindAnswers, ctx: MindContext): number {
  let s = 0
  if (a.situation) { const i = t.situation.indexOf(a.situation); if (i === 0) s += 5; else if (i > 0) s += 3 }
  if (t.mood.includes(a.mood)) s += 3
  if (a.need && t.need.includes(a.need)) s += 2.5
  if (t.time_blocks.includes(timeBlockFor(ctx.now))) s += 0.5
  if (ctx.doneToday?.has(t.id)) s -= 2
  const hist = (ctx.log ?? []).filter((e) => e.id === t.id && e.outcome)
  for (const e of hist.slice(-3)) s += e.outcome === 'better' ? 0.25 : -0.25
  return s
}

export type FitLevel = 'strong' | 'close' | 'fallback'
export interface MindResult { track: Tagged; alts: Tagged[]; fit: FitLevel; reflection: string }

export function recommend(a: MindAnswers, ctx: MindContext, tracks = taggedTracks()): MindResult {
  tracks = tracks.filter((t) => availableAt(t, ctx.now))
  // "Okay, just need a reset" with no situation → the reset for this time of day.
  if (DIRECT_MOODS.has(a.mood) && !a.situation) {
    const hero = pickReset(ctx.now, ctx.doneToday ?? new Set(), tracks).hero
    const byId = Object.fromEntries(tracks.map((t) => [t.id, t]))
    const track = byId[hero.id] ?? tracks.find((t) => t.id === QUICK_RESET_ID)!
    const alts = [QUICK_RESET_ID, ...track.related].map((id) => byId[id]).filter((t) => t && t.id !== track.id).slice(0, 2)
    return { track, alts, fit: 'strong', reflection: 'Just a reset, then. A short one for right now.' }
  }
  const ranked = tracks
    .filter((t) => t.id !== QUICK_RESET_ID)
    .map((t) => ({ t, s: scoreTrack(t, a, ctx) }))
    .sort((x, y) => y.s - x.s || x.t.duration_sec - y.t.duration_sec)
  const quick = tracks.find((t) => t.id === QUICK_RESET_ID)!
  const top = ranked[0]
  const sitHit = !!a.situation && !!top && top.t.situation.includes(a.situation)
  const fit: FitLevel = !top || top.s < 3 ? 'fallback' : sitHit ? 'strong' : 'close'
  const track = fit === 'fallback' ? quick : top.t
  const alts = ranked.filter((r) => r.t.id !== track.id && r.s >= 3).slice(0, 2).map((r) => r.t)
  if (alts.length < 2 && track.id !== QUICK_RESET_ID) alts.push(quick)
  return { track, alts: alts.slice(0, 2), fit, reflection: reflect(a, fit) }
}

export function reflect(a: MindAnswers, fit: FitLevel = 'strong'): string {
  const sit = SITUATIONS.find((s) => s.id === a.situation)?.reflect ?? 'Something is weighing on you'
  const need = NEEDS.find((n) => n.id === a.need)?.verb
  const base = need ? `${sit}, and you want to ${need}.` : `${sit}.`
  if (fit === 'close') return `${base} Nothing is made for exactly this yet, so here's the closest fit.`
  if (fit === 'fallback') return `${base} Let's start with a short reset to steady.`
  return base
}
