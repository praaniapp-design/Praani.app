/**
 * QA-only prototype session for the pose rig: neck release -> seated twist -> standing side stretch.
 * Never part of ALL_VOICE_SESSIONS, so the clip validators, release rules and every real surface ignore it.
 * Reachable only with `?voiceqa=1&posemotion=1`. Reuses existing clip ids; unrendered clips are simply silent.
 */
import source from './yoga-voice-source.json'
import type { VoiceSession, VoiceStep } from './voiceSessions'

const clipText = (id: string) => (source.clips as Record<string, { text: string }>)[id]?.text ?? ''
const step = (
  key: string,
  name: string,
  sec: number,
  side: VoiceStep['side'],
  enter: string,
  hold?: string
): VoiceStep => ({
  key,
  name,
  sec,
  art: null,
  side,
  enter,
  cue: clipText(enter),
  hold,
  holdAtSec: hold ? Math.round(sec / 2) : undefined,
})

export const POSE_MOTION_DEMO: VoiceSession = {
  id: 'pose-motion-demo',
  name: 'Pose motion prototype',
  family: 'desk',
  place: 'At your chair, then standing',
  summary: 'Prototype: neck release, seated twist, standing side stretch.',
  skip: 'Prototype for review only.',
  free: true,
  musicDefault: false,
  when: ['any'],
  totalSec: 36,
  intro: 'i-desk-neck',
  outro: 'o-desk-neck',
  steps: [
    step('neck-ear-r', 'Ear to right shoulder', 12, 'right', 'm-neck-ear-r'),
    step('twist-r', 'Twist, right', 12, 'right', 'm-twist-r'),
    step('reach-lean-r', 'Reach and lean right', 12, 'right', 'm-reach-lean-r'),
  ],
}
