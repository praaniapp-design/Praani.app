import source from './yoga-voice-source.json'
import type { VoiceSession, VoiceSide, VoiceStep } from './voiceSessions'

const clips = source.clips as Record<string, { text: string }>

function step(
  key: string,
  name: string,
  sec: number,
  enter: string,
  still: string,
  flip = false,
  side: VoiceSide = 'none'
): VoiceStep {
  return {
    key,
    name,
    sec,
    art: null,
    stretchStill: still,
    stretchFlip: flip || undefined,
    side,
    enter,
    cue: clips[enter]?.text ?? name,
  }
}

function pack(
  partial: Omit<VoiceSession, 'steps' | 'totalSec' | 'musicDefault' | 'free'> & {
    steps: VoiceStep[]
  }
): VoiceSession {
  return {
    ...partial,
    free: true,
    musicDefault: false,
    totalSec: partial.steps.reduce((sum, item) => sum + item.sec, 0),
  }
}

/** Longer seated morning. Reuses desk voice lines. No mat. */
export const STRETCH_MORNING = pack({
  id: 'stretch-morning',
  name: 'Morning desk wake',
  family: 'desk',
  place: 'In your chair',
  summary: 'Neck, shoulders, and an easy twist before the day starts.',
  skip: 'Keep every move small. Skip a turn that makes you dizzy.',
  when: ['morning'],
  intro: 'i-stretch-morning',
  outro: 'o-desk-neck',
  steps: [
    step('settle', 'Sit tall', 20, 'm-settle', 'sit-tall'),
    step('chin-tuck', 'Chin tuck', 20, 'm-chin-tuck', 'chin-tuck'),
    step('neck-ear-r', 'Ear to right shoulder', 20, 'm-neck-ear-r', 'ear-side', false, 'right'),
    step('neck-ear-l', 'Ear to left shoulder', 20, 'm-neck-ear-l', 'ear-side', true, 'left'),
    step('shrug', 'Shoulder lift and drop', 25, 'm-shrug', 'shrug'),
    step('shoulder-roll', 'Shoulder rolls', 25, 'm-shoulder-roll', 'shrug'),
    step('cactus', 'Open the chest', 25, 'm-cactus', 'chest-open'),
    step('side-bend-r', 'Side bend, right', 20, 'm-side-bend-r', 'side-bend', false, 'right'),
    step('side-bend-l', 'Side bend, left', 20, 'm-side-bend-l', 'side-bend', true, 'left'),
    step('twist-r', 'Twist, right', 25, 'm-twist-r', 'twist', false, 'right'),
    step('twist-l', 'Twist, left', 25, 'm-twist-l', 'twist', true, 'left'),
    step('sit-tall', 'Sit tall', 20, 'm-sit-tall', 'sit-tall'),
  ],
})

/** Seated hips and a slow march after lunch. Not a standing flow. */
export const STRETCH_LUNCH = pack({
  id: 'stretch-lunch',
  name: 'After-lunch reset',
  family: 'desk',
  place: 'In your chair',
  summary: 'Wake the hips and legs without leaving your seat.',
  skip: 'Skip figure-four if a knee does not like it. Do not force the knee down.',
  when: ['after-lunch'],
  intro: 'i-desk-hips',
  outro: 'o-desk-hips',
  steps: [
    step('settle', 'Sit tall', 15, 'm-settle', 'sit-tall'),
    step('march', 'Seated march', 25, 'm-march', 'march'),
    step('figure4-r', 'Figure four, right', 40, 'm-figure4-r', 'figure4', false, 'right'),
    step('figure4-l', 'Figure four, left', 40, 'm-figure4-l', 'figure4', true, 'left'),
    step('fold', 'Fold forward', 30, 'm-fold', 'fold'),
    step('sit-tall', 'Sit tall', 20, 'm-sit-tall', 'sit-tall'),
  ],
})

/** Seated close of the day. */
export const STRETCH_ENDDAY = pack({
  id: 'stretch-endday',
  name: 'End-of-day release',
  family: 'desk',
  place: 'In your chair',
  summary: 'Let the neck and shoulders down before you stop.',
  skip: 'Keep the turns small. Skip anything that feels sharp.',
  when: ['end-of-day', 'evening', 'night'],
  intro: 'i-desk-endofday',
  outro: 'o-desk-endofday',
  steps: [
    step('exhale-day', 'Sit back and sigh', 20, 'm-exhale-day', 'sit-tall'),
    step('neck-ear-r', 'Ear to right shoulder', 20, 'm-neck-ear-r', 'ear-side', false, 'right'),
    step('neck-ear-l', 'Ear to left shoulder', 20, 'm-neck-ear-l', 'ear-side', true, 'left'),
    step('shoulder-roll', 'Shoulder rolls', 25, 'm-shoulder-roll', 'shrug'),
    step('cactus', 'Open the chest', 25, 'm-cactus', 'chest-open'),
    step('twist-both', 'Seated twist, each side', 30, 'm-twist-both', 'twist'),
    step('sit-tall', 'Sit tall', 20, 'm-sit-tall', 'sit-tall'),
  ],
})

export const STRETCH_COMPOSED: VoiceSession[] = [STRETCH_MORNING, STRETCH_LUNCH, STRETCH_ENDDAY]

export const STRETCH_PLAN_IDS = [
  'stretch-morning',
  'desk-neck',
  'desk-shoulders',
  'desk-wrists',
  'desk-eyes',
  'desk-spine',
  'desk-hips',
  'stretch-lunch',
  'stretch-endday',
] as const
