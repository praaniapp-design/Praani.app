/**
 * Voice guidance for the 16 Yoga classes users can open from /yoga/classes.
 *
 * Single source of truth for BOTH the pose timer and the voice cues of those classes: the studio library takes
 * each class's per-pose seconds from this plan (and skips the duration normalizer), so the on-screen countdown
 * and the cue times can never disagree. Cue `at` is seconds from the start of the pose on the session timer.
 *
 * Timing rules (enforced by __tests__/studioYogaVoicePlan.test.ts):
 *   - after a setup (enter) or side-switch cue, at least GAP = 5 s before the next cue (time to get into position)
 *   - after a hold cue, at least SETTLE = 3 s of quiet before the next cue
 *   - the exit cue finishes BUF = 2 s before the pose ends
 *   - one-sided poses switch sides at the midpoint
 * Voice only. No music bed. Classes start directly on their first pose (no intro / outro clip).
 */
import plan from './studio-yoga-voice-plan.json'

export type StudioVoiceRole = 'enter' | 'hold' | 'switch' | 'exit'
export type StudioVoiceCue = { clip: string; role: StudioVoiceRole; at: number }
export type StudioVoicePose = { slug: string; seconds: number; cues: StudioVoiceCue[] }
export type StudioVoiceCourse = {
  rest: number
  totalSec: number
  minutes: number
  poses: StudioVoicePose[]
}
export type StudioVoiceClip = { file: string; sec: number; text: string }

type Plan = {
  rules: { GAP: number; SETTLE: number; BUF: number }
  clips: Record<string, StudioVoiceClip>
  courses: Record<string, StudioVoiceCourse>
}

const P = plan as unknown as Plan

export const STUDIO_VOICE_RULES = P.rules
export const STUDIO_VOICE_CLIPS: Record<string, StudioVoiceClip> = P.clips
export const STUDIO_VOICE_COURSES: Record<string, StudioVoiceCourse> = P.courses
export const STUDIO_VOICE_COURSE_IDS: string[] = Object.keys(P.courses)

export function studioVoiceCourse(courseId: string | undefined | null): StudioVoiceCourse | null {
  if (!courseId) {
    return null
  }
  return P.courses[courseId] ?? null
}

/** Every clip a class can play, in first-use order (for preloading). */
export function studioVoiceClipIds(courseId: string): string[] {
  const c = studioVoiceCourse(courseId)
  if (!c) {
    return []
  }
  const seen = new Set<string>()
  for (const p of c.poses) {
    for (const q of p.cues) {
      seen.add(q.clip)
    }
  }
  return [...seen]
}
