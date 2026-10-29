/**
 * Voice-guided yoga sessions (docs/YOGA-EXPERIENCE-PLAN-2026-10-15.md).
 * Source of truth: yoga-voice-source.json (written by tools/yoga-voice/author_sessions.py, also the TTS script source).
 * Every authored session is on the hub. A missing clip stays mute in the player;
 * the timer and the on-screen line keep going (docs/YOGA-VOICE-QUEUE.md).
 */
import source from './yoga-voice-source.json'
import { DESK_STEP_STILL } from './stretchStills'
import { STRETCH_COMPOSED, STRETCH_PLAN_IDS } from './stretchPlan'
import { YOGA_VOICE_AUDIO } from './yogaVoiceAudio'
import { POSE_MOTION_DEMO } from './poseMotionDemo'
import { POSE_RIG_ENABLED } from '../../../components/yoga/poseRig/flag'

export type VoiceFamily = 'desk' | 'morning' | 'evening' | 'night'
export type VoiceSide = 'none' | 'left' | 'right' | 'both'
export type VoiceMoment =
  | 'any'
  | 'between-meetings'
  | 'after-lunch'
  | 'end-of-day'
  | 'morning'
  | 'weekend'
  | 'evening'
  | 'night'

export type VoiceStep = {
  key: string
  name: string
  sec: number
  /** Yoga-library slug. Stretch sessions leave this null and use stretchStill. */
  art: string | null
  /** Office still key in assets/images/stretch. Stretch only. */
  stretchStill?: string
  /** Mirror the still for the other side. */
  stretchFlip?: boolean
  side: VoiceSide
  enter: string
  /** The spoken enter cue, shown as the on-screen caption. */
  cue: string
  hold?: string
  /** Seconds into the step at which the hold cue fires (half-way). */
  holdAtSec?: number
  /** Seconds into a two-sided step when the "switch" chime + haptic fire. */
  sideSwitchAtSec?: number
}

export type VoiceSession = {
  id: string
  name: string
  family: VoiceFamily
  place: string
  summary: string
  /** Who should skip / adapt (general guidance, not medical advice). */
  skip: string
  free: boolean
  musicDefault: boolean
  when: VoiceMoment[]
  totalSec: number
  intro: string
  outro: string
  steps: VoiceStep[]
}

type SourceStep = Omit<VoiceStep, 'holdAtSec' | 'sideSwitchAtSec' | 'cue'>
type SourceSession = Omit<VoiceSession, 'steps' | 'when'> & { steps: SourceStep[]; when: string[] }

export const VOICE_SAFETY_LINE = source.safeLine

function build(s: SourceSession): VoiceSession {
  return {
    ...s,
    when: s.when as VoiceMoment[],
    steps: s.steps.map((st) => {
      const still = s.family === 'desk' ? DESK_STEP_STILL[st.key] : undefined
      return {
        ...st,
        art: s.family === 'desk' ? null : st.art,
        stretchStill: still?.still,
        stretchFlip: still?.flip,
        cue: (source.clips as Record<string, { text: string }>)[st.enter].text,
        holdAtSec: st.hold ? Math.round(st.sec / 2) : undefined,
        sideSwitchAtSec: st.side === 'both' ? Math.round(st.sec / 2) : undefined,
      }
    }),
  }
}

export const ALL_VOICE_SESSIONS: VoiceSession[] = (
  source.sessions as unknown as SourceSession[]
).map(build)

export function clipIdsFor(s: VoiceSession): string[] {
  const ids = new Set<string>([s.intro, s.outro])
  s.steps.forEach((st) => {
    ids.add(st.enter)
    if (st.hold) {
      ids.add(st.hold)
    }
  })
  return [...ids]
}

export function isVoiceSessionReady(
  s: VoiceSession,
  have: Record<string, unknown> = YOGA_VOICE_AUDIO
): boolean {
  return clipIdsFor(s).every((id) => !!have[id])
}

/** Seated day plan only. Standing desk flows and mat classes stay off Stretch. */
export function isVoiceSessionOffered(
  s: VoiceSession,
  _have: Record<string, unknown> = YOGA_VOICE_AUDIO
): boolean {
  void _have
  return (STRETCH_PLAN_IDS as readonly string[]).includes(s.id)
}

/** All authored sessions. `?voiceqa=1` also lists the pose-motion demo. */
const SHOW_ALL_FOR_QA =
  typeof window !== 'undefined' && /[?&]voiceqa=1\b/.test(String(window.location?.search ?? ''))
// `?voiceqa=1&posemotion=1` also lists the pose-motion prototype session (see poseMotionDemo.ts). QA only.
const SHOW_POSE_DEMO =
  POSE_RIG_ENABLED &&
  SHOW_ALL_FOR_QA &&
  /[?&]posemotion=1\b/.test(String(window.location?.search ?? ''))
export const VOICE_SESSIONS: VoiceSession[] = [
  ...STRETCH_COMPOSED,
  ...ALL_VOICE_SESSIONS.filter((s) => SHOW_ALL_FOR_QA || isVoiceSessionOffered(s)),
  ...(SHOW_POSE_DEMO ? [POSE_MOTION_DEMO] : []),
]

export const DESK_VOICE_SESSIONS = VOICE_SESSIONS.filter((s) => s.family === 'desk')
export const FULL_VOICE_SESSIONS = VOICE_SESSIONS.filter((s) => s.family !== 'desk')

export function getVoiceSession(id: string | undefined): VoiceSession | undefined {
  return VOICE_SESSIONS.find((s) => s.id === id)
}

export function formatSessionLength(totalSec: number): string {
  const half = Math.max(1, Math.round(totalSec / 30))
  const m = Math.floor(half / 2)
  if (m === 0) {
    return '½ min'
  }
  return half % 2 ? `${m}½ min` : `${m} min`
}

/** Entitlement id for a guided session. Prefixed so it can never collide with a legacy class id (e.g. 'morning-flow'). */
export const voiceAccessId = (sessionId: string) => `voice:${sessionId}`

/**
 * Free guided sessions. The whole desk set is free so a daily chair habit can form.
 * Morning Wake-Up stays free. Longer morning flow, evening and night stay with membership.
 */
export const FREE_VOICE_SESSION_IDS = [
  ...new Set([
    ...STRETCH_PLAN_IDS,
    ...ALL_VOICE_SESSIONS.filter((s) => s.free && s.family !== 'desk').map((s) => s.id),
    ...(SHOW_POSE_DEMO ? [POSE_MOTION_DEMO.id] : []),
  ]),
]
