/**
 * Trainer-authored effect profiles for sessions used in Mood Flows.
 * Placement must match axes + avoid rails — never title similarity.
 */

export type EffectAxis = 'calm' | 'energy' | 'focus' | 'stress_relief' | 'rest'

export type PhysicalEffect = 'activation' | 'release' | 'mobility' | 'grounding'

export type EffectIntensity = 'gentle' | 'moderate' | 'activating'

export type AvoidWhen = 'high_stress' | 'low_energy' | 'pre_sleep'

export type ContentModality = 'breathe' | 'yoga' | 'listen' | 'walk' | 'guided_video'

export type ContentEffectProfile = {
  /** techniqueId | courseId | soundTrackId | walk-{minutes} */
  id: string
  modality: ContentModality
  mental: Partial<Record<EffectAxis, 0 | 1 | 2>>
  physical: Partial<Record<PhysicalEffect, 0 | 1 | 2>>
  intensity: EffectIntensity
  avoidWhen?: AvoidWhen[]
  /** Trainer one-liner shown in prescription UI */
  why: string
}

function p(profile: ContentEffectProfile): ContentEffectProfile {
  return profile
}

/** Core catalog — every Mood Flow step must resolve here. */
export const CONTENT_EFFECT_PROFILES: ContentEffectProfile[] = [
  // ── Breathe ──────────────────────────────────────────────────────────────
  p({
    id: 'physiological-sigh',
    modality: 'breathe',
    mental: { stress_relief: 2, calm: 1 },
    physical: { release: 2, grounding: 1 },
    intensity: 'gentle',
    why: 'Two stacked inhales + long sigh — fastest downshift for a stress spike.',
  }),
  p({
    id: 'long-exhale',
    modality: 'breathe',
    mental: { calm: 2, stress_relief: 2, rest: 1 },
    physical: { release: 2, grounding: 1 },
    intensity: 'gentle',
    why: 'Longer exhales cue the parasympathetic system toward calm.',
  }),
  p({
    id: 'coherent',
    modality: 'breathe',
    mental: { calm: 2, focus: 1, energy: 1 },
    physical: { grounding: 2 },
    intensity: 'gentle',
    why: 'Even rhythm balances mood without pushing energy up or down hard.',
  }),
  p({
    id: 'diaphragmatic',
    modality: 'breathe',
    mental: { calm: 2, stress_relief: 1, rest: 1 },
    physical: { release: 1, grounding: 2 },
    intensity: 'gentle',
    why: 'Belly breath settles the nervous system and softens held tension.',
  }),
  p({
    id: 'box',
    modality: 'breathe',
    mental: { focus: 2, calm: 1 },
    physical: { grounding: 2 },
    intensity: 'gentle',
    why: 'Equal counts steady attention without overstimulating the body.',
  }),
  p({
    id: 'ujjayi',
    modality: 'breathe',
    mental: { focus: 2, energy: 1, calm: 1 },
    physical: { activation: 1, grounding: 1 },
    intensity: 'moderate',
    avoidWhen: ['pre_sleep'],
    why: 'Ocean breath sharpens focus with a soft activating edge.',
  }),
  p({
    id: 'bhramari',
    modality: 'breathe',
    mental: { stress_relief: 2, calm: 2 },
    physical: { release: 2, grounding: 1 },
    intensity: 'gentle',
    why: 'Humming vibration quiets a racing mind from the inside out.',
  }),
  p({
    id: 'deep-calm',
    modality: 'breathe',
    mental: { calm: 2, focus: 1, rest: 1 },
    physical: { grounding: 2, release: 1 },
    intensity: 'gentle',
    why: 'Slow cadence for steady mood when you need to stay clear, not sleepy.',
  }),

  // ── Yoga ─────────────────────────────────────────────────────────────────
  p({
    id: 'morning-flow',
    modality: 'yoga',
    mental: { energy: 2, focus: 1, calm: 1 },
    physical: { activation: 2, mobility: 2 },
    intensity: 'moderate',
    avoidWhen: ['high_stress', 'pre_sleep'],
    why: 'Standing wake-up sequence lifts energy gently through the whole body.',
  }),
  p({
    id: 'energy-quick-8',
    modality: 'yoga',
    mental: { energy: 2, focus: 1 },
    physical: { activation: 2, mobility: 1 },
    intensity: 'activating',
    avoidWhen: ['high_stress', 'pre_sleep', 'low_energy'],
    why: 'Short standing stretches when you need a quick physical lift.',
  }),
  p({
    id: 'easy-stretch-10',
    modality: 'yoga',
    mental: { calm: 2, stress_relief: 1, rest: 1 },
    physical: { release: 2, mobility: 1, grounding: 1 },
    intensity: 'gentle',
    why: 'Floor stretches for back and hips — regulation without standing demand.',
  }),
  p({
    id: 'stress-relief-15',
    modality: 'yoga',
    mental: { stress_relief: 2, calm: 2 },
    physical: { release: 2, grounding: 1 },
    intensity: 'gentle',
    why: 'Floor poses drain tension from hips and back after a spike.',
  }),
  p({
    id: 'spine-twist-12',
    modality: 'yoga',
    mental: { stress_relief: 2, calm: 1 },
    physical: { release: 2, mobility: 1 },
    intensity: 'gentle',
    why: 'Slow twists unwind the spine and interrupt held stress patterns.',
  }),
  p({
    id: 'focus-balance-10',
    modality: 'yoga',
    mental: { focus: 2, calm: 1 },
    physical: { grounding: 2, activation: 1 },
    intensity: 'moderate',
    avoidWhen: ['high_stress', 'pre_sleep'],
    why: 'Balance shapes train steady attention without aggressive cardio.',
  }),
  p({
    id: 'calm-breath-10',
    modality: 'yoga',
    mental: { calm: 2, focus: 1 },
    physical: { grounding: 2, release: 1 },
    intensity: 'gentle',
    why: 'Seated breath-led shapes maintain ease without pushing intensity.',
  }),
  p({
    id: 'hip-lunch-12',
    modality: 'yoga',
    mental: { calm: 1, stress_relief: 1, rest: 1 },
    physical: { release: 2, mobility: 2 },
    intensity: 'gentle',
    why: 'Hip openers release sitting tension and quiet mental noise.',
  }),
  p({
    id: 'evening-unwind',
    modality: 'yoga',
    mental: { rest: 2, calm: 2, stress_relief: 1 },
    physical: { release: 2, grounding: 1 },
    intensity: 'gentle',
    why: 'Floor stretches and rest to release the day toward sleep.',
  }),
  p({
    id: 'decompress-8',
    modality: 'yoga',
    mental: { stress_relief: 2, calm: 1, rest: 1 },
    physical: { release: 2 },
    intensity: 'gentle',
    why: 'Child’s pose and twists — short floor reset when tension is high.',
  }),
  p({
    id: 'sleep-evening-10',
    modality: 'yoga',
    mental: { rest: 2, calm: 1 },
    physical: { release: 2, grounding: 1 },
    intensity: 'gentle',
    why: 'Forward folds and twists prepare the body for sleep.',
  }),

  // ── Listen ───────────────────────────────────────────────────────────────
  p({
    id: 'essential-body-scan-3',
    modality: 'listen',
    mental: { calm: 2, rest: 1, stress_relief: 1 },
    physical: { grounding: 2, release: 1 },
    intensity: 'gentle',
    why: 'Short body scan anchors attention in sensation, not rumination.',
  }),
  p({
    id: 'essential-breathing-6',
    modality: 'listen',
    mental: { calm: 2, stress_relief: 2 },
    physical: { grounding: 1 },
    intensity: 'gentle',
    why: 'Guided breath meditation extends regulation after a downshift.',
  }),
  p({
    id: 'legacy-calming',
    modality: 'listen',
    mental: { calm: 2, stress_relief: 2 },
    physical: { release: 1, grounding: 1 },
    intensity: 'gentle',
    why: 'Longer calm audio to settle the nervous system after movement.',
  }),
  p({
    id: 'legacy-deep-quick-relax',
    modality: 'listen',
    mental: { stress_relief: 2, calm: 2 },
    physical: { release: 2 },
    intensity: 'gentle',
    why: 'Guided release when anxiety needs more than breath alone.',
  }),
  p({
    id: 'legacy-quick-powerful',
    modality: 'listen',
    mental: { focus: 2, energy: 1 },
    physical: { activation: 1, grounding: 1 },
    intensity: 'moderate',
    avoidWhen: ['pre_sleep', 'high_stress'],
    why: 'Short focus meditation to clear the mind for work.',
  }),
  p({
    id: 'legacy-deep-breathing',
    modality: 'listen',
    mental: { focus: 2, calm: 1 },
    physical: { grounding: 2 },
    intensity: 'gentle',
    why: 'Breath-led focus without stimulating the body.',
  }),
  p({
    id: 'legacy-yawn-stretch',
    modality: 'listen',
    mental: { energy: 2, calm: 1 },
    physical: { activation: 1, mobility: 1 },
    intensity: 'gentle',
    avoidWhen: ['pre_sleep', 'high_stress'],
    why: 'Gentle wake cues for low energy without a hard push.',
  }),
  p({
    id: 'legacy-deep-sleep',
    modality: 'listen',
    mental: { rest: 2, calm: 1 },
    physical: { release: 2, grounding: 1 },
    intensity: 'gentle',
    why: 'Sleep audio closes a wind-down stack — no activation.',
  }),
  p({
    id: 'legacy-good-sleep',
    modality: 'listen',
    mental: { rest: 2 },
    physical: { release: 1, grounding: 1 },
    intensity: 'gentle',
    why: 'Soft sleep guidance when the body is already settling.',
  }),

  // ── Walk ─────────────────────────────────────────────────────────────────
  p({
    id: 'walk-5',
    modality: 'walk',
    mental: { energy: 2, focus: 1, calm: 1 },
    physical: { activation: 2, mobility: 1 },
    intensity: 'moderate',
    avoidWhen: ['high_stress', 'pre_sleep'],
    why: 'Short intentional walk — soft activation through outdoor rhythm.',
  }),
  p({
    id: 'walk-8',
    modality: 'walk',
    mental: { energy: 2, focus: 1 },
    physical: { activation: 2, mobility: 1 },
    intensity: 'moderate',
    avoidWhen: ['high_stress', 'pre_sleep'],
    why: 'Slightly longer walk to lift energy after breath and light yoga.',
  }),

  // ── Guided video (existing catalogue IDs only) ───────────────────────────
  p({
    id: 'desk_yoga_001',
    modality: 'guided_video',
    mental: { stress_relief: 2, calm: 1 },
    physical: { release: 2, mobility: 1 },
    intensity: 'gentle',
    why: 'Desk neck and shoulder release — tension relief without leaving your chair.',
  }),
  p({
    id: 'desk_yoga_003',
    modality: 'guided_video',
    mental: { stress_relief: 1, calm: 1, focus: 1 },
    physical: { release: 1, mobility: 1 },
    intensity: 'gentle',
    why: 'Quick posture reset for rounded shoulders after sitting.',
  }),
  p({
    id: 'breath-nervous-reset',
    modality: 'guided_video',
    mental: { stress_relief: 2, calm: 2 },
    physical: { release: 1, grounding: 1 },
    intensity: 'gentle',
    why: 'Extended-exhale video to downshift anxiety at the desk.',
  }),
  p({
    id: 'breath-box-2min',
    modality: 'guided_video',
    mental: { focus: 2, calm: 1, stress_relief: 1 },
    physical: { grounding: 1 },
    intensity: 'gentle',
    why: 'Two-minute box breath video when pressure hits.',
  }),
  p({
    id: 'breath-box-5min',
    modality: 'guided_video',
    mental: { focus: 2, calm: 1 },
    physical: { grounding: 1 },
    intensity: 'gentle',
    avoidWhen: ['pre_sleep'],
    why: 'Longer box breath video to rebuild focus before deep work.',
  }),
  p({
    id: 'breath-478-sleep',
    modality: 'guided_video',
    mental: { rest: 2, calm: 1, stress_relief: 1 },
    physical: { release: 1, grounding: 1 },
    intensity: 'gentle',
    why: '4-7-8 breath video to slow the system toward sleep.',
  }),
  p({
    id: 'stretch_002',
    modality: 'guided_video',
    mental: { calm: 1, stress_relief: 1, energy: 1 },
    physical: { mobility: 2, release: 1 },
    intensity: 'gentle',
    avoidWhen: ['high_stress'],
    why: 'Daily stretch for mobility and a soft stress release.',
  }),
  p({
    id: 'stretch_003',
    modality: 'guided_video',
    mental: { calm: 1, rest: 1 },
    physical: { release: 2, mobility: 1 },
    intensity: 'gentle',
    why: 'Short cool-down stretches when you need a quick body reset.',
  }),
  p({
    id: 'bk_meditation_experience_vr',
    modality: 'guided_video',
    mental: { calm: 2, rest: 1 },
    physical: { grounding: 1 },
    intensity: 'gentle',
    why: 'Raja Yoga meditation film to settle the mind.',
  }),
  p({
    id: 'meditation_sleep_better_tonight',
    modality: 'guided_video',
    mental: { rest: 2, calm: 1 },
    physical: { release: 1 },
    intensity: 'gentle',
    why: 'Guided sleep meditation to close the evening.',
  }),
  p({
    id: 'meditation_calm_your_mind',
    modality: 'guided_video',
    mental: { calm: 2, stress_relief: 1 },
    physical: { grounding: 1 },
    intensity: 'gentle',
    why: 'Calm-mind meditation video when thoughts feel busy.',
  }),
]

const BY_ID = new Map(CONTENT_EFFECT_PROFILES.map((x) => [x.id, x]))

export function getContentEffect(id: string): ContentEffectProfile | undefined {
  return BY_ID.get(id)
}

export function walkEffectId(targetMinutes: number): string {
  return `walk-${targetMinutes}`
}

export function effectIdForStep(step: {
  modality: ContentModality
  techniqueId?: string
  courseId?: string
  soundTrackId?: string
  targetMinutes?: number
  videoId?: string
}): string | null {
  switch (step.modality) {
    case 'breathe':
      return step.techniqueId ?? null
    case 'yoga':
      return step.courseId ?? null
    case 'listen':
      return step.soundTrackId ?? null
    case 'walk':
      return step.targetMinutes != null ? walkEffectId(step.targetMinutes) : null
    case 'guided_video':
      return step.videoId ?? null
    default:
      return null
  }
}
