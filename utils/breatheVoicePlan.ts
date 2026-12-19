import source from '../data/yoga/voice/yoga-voice-source.json'

/**
 * Pure plan for the spoken Breathe cues. Slots follow buildStepsMetadata: 0 inhale, 1 hold, 2 exhale, 3 hold.
 * A cue fires at the phase start (the same moment the sphere starts moving). A halfway cue fires only on
 * phases the author marked with one (7 s or longer).
 */
type TechVoice = {
  steps: number[]
  intro: string
  cues: (string | null)[]
  mids: (string | null)[]
}
const BREATHE = source.breathe as Record<string, TechVoice>

export type PhaseVoicePlan = { cue: string | null; mid: string | null; midAtMs: number }

export function breatheVoiceTechniqueIds(): string[] {
  return Object.keys(BREATHE)
}

export function hasBreatheVoice(techId: string): boolean {
  return !!BREATHE[techId]
}

export function breatheIntroClip(techId: string): string | null {
  return BREATHE[techId]?.intro ?? null
}

export const BREATHE_OUTRO_CLIP = 'b-outro'

/** All clip ids a technique can speak (for preloading). */
export function breatheClipIds(techId: string): string[] {
  const t = BREATHE[techId]
  if (!t) return []
  return [
    ...new Set([t.intro, BREATHE_OUTRO_CLIP, ...t.cues, ...t.mids].filter(Boolean) as string[]),
  ]
}

export function phaseVoicePlan(
  techId: string,
  slot: number,
  phaseMs: number,
  steps?: number[]
): PhaseVoicePlan {
  const t = BREATHE[techId]
  // Only speak when the app's real phase timing matches what the clips were written for.
  if (!t || (steps && steps.some((v, i) => v !== t.steps[i])) || phaseMs <= 0) {
    return { cue: null, mid: null, midAtMs: 0 }
  }
  const mid = t.mids[slot] ?? null
  return { cue: t.cues[slot] ?? null, mid, midAtMs: mid ? Math.round(phaseMs / 2) : 0 }
}

/**
 * A technique speaks only when every phase cue it needs is rendered (a half-voiced breath would sound broken).
 * The per-technique intro falls back to the generic intro when its own clip is not rendered yet.
 */
export function breatheVoiceReady(techId: string, has: (clip: string) => boolean): boolean {
  const t = BREATHE[techId]
  if (!t) return false
  const need = [...t.cues, ...t.mids].filter(Boolean) as string[]
  return need.every(has) && has(BREATHE_OUTRO_CLIP)
}

export function breatheIntroFor(techId: string, has: (clip: string) => boolean): string | null {
  const own = breatheIntroClip(techId)
  if (own && has(own)) return own
  return has('b-intro') ? 'b-intro' : null
}
