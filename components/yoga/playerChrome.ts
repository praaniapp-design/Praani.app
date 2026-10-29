import type { VoiceStep } from '../../data/yoga/voice/voiceSessions'

/** How full each progress segment is, in step order. */
export function segmentFills(count: number, index: number, progress: number): number[] {
  const p = Math.min(1, Math.max(0, progress))
  const i = Math.min(Math.max(0, index), Math.max(0, count - 1))
  return Array.from({ length: count }, (_, n) => (n < i ? 1 : n === i ? p : 0))
}

export function nextStepCue(
  steps: Pick<VoiceStep, 'name' | 'sec'>[],
  index: number
): { label: 'NEXT' | 'LAST STEP'; name: string | null; sec: number | null } {
  const next = steps[index + 1]
  if (!next) {
    return { label: 'LAST STEP', name: null, sec: null }
  }
  return { label: 'NEXT', name: next.name, sec: next.sec }
}

/**
 * Line under the timer. When the ring already shows the step name, drop a first sentence
 * that only repeats that name.
 */
export function cueBelow(name: string, cue: string, nameShownInRing: boolean): string | null {
  const raw = cue.trim()
  if (!raw) return null
  if (!nameShownInRing) return raw
  const sentence = raw.match(/^.*?[.!?](?:\s|$)/)?.[0] ?? raw
  const words = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2)
  const nameWords = new Set(words(name))
  const overlap = words(sentence).filter((w) => nameWords.has(w)).length
  const repeats = nameWords.size > 0 && overlap >= Math.min(2, nameWords.size)
  if (!repeats) return raw
  const rest = raw.slice(sentence.length).trim()
  return rest || null
}
