/**
 * Breath guidance derived from the SPOKEN cue. The enter cue plays CUE_START_MS after the step starts (chime on) and
 * lasts the rendered clip's real duration (manifest) or, if the clip is not rendered yet, an estimate from word count.
 * The moment of "breathe in" / "breathe out" is placed by the word's position inside that clip, so the on-screen
 * label changes when the voice says it (to within about a word, not to the millisecond: we have no word timestamps).
 */
export type BreathEvent = { atMs: number; phase: 'in' | 'out'; durMs: number }
export const CUE_START_MS = 600
export const WORDS_PER_SEC = 2.3
const IN = /\b(breathe in|breath in|inhale|inhaling)\b/i
const OUT = /\b(breathe out|breath out|exhale|exhaling)\b/i
export const IN_MS = 4000
export const OUT_MS = 6000

export function breathPlan(text: string, clipDurSec: number): BreathEvent[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const dur = (clipDurSec > 0 ? clipDurSec : words.length / WORDS_PER_SEC) * 1000
  const out: BreathEvent[] = []
  for (const [re, phase, durMs] of [
    [IN, 'in', IN_MS],
    [OUT, 'out', OUT_MS],
  ] as const) {
    const m = re.exec(text)
    if (!m) continue
    const wordIdx = text.slice(0, m.index).split(/\s+/).filter(Boolean).length
    out.push({ atMs: Math.round(CUE_START_MS + (wordIdx / words.length) * dur), phase, durMs })
  }
  return out.sort((a, b) => a.atMs - b.atMs)
}

/** Active breath phase at a step time, with 0..1 progress; null when the voice has not (or no longer) cued one. */
export function breathAt(
  plan: BreathEvent[],
  elapsedMs: number
): { phase: 'in' | 'out'; t: number } | null {
  let cur: BreathEvent | null = null
  for (const e of plan) if (elapsedMs >= e.atMs) cur = e
  if (!cur) return null
  const t = (elapsedMs - cur.atMs) / cur.durMs
  return t > 1 ? null : { phase: cur.phase, t }
}
