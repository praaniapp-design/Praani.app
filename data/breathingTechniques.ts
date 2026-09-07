import { ImageSourcePropType } from 'react-native'

export type BreathingStepId = 'inhale' | 'exhale' | 'hold'
export type BreathingAudioId =
  | 'inhale'
  | 'exhale'
  | 'hold'
  | 'sighOut'
  | 'hum'
  | 'ha'
  | 'inhaleMore'
export type BreathingLevel = 'beginner' | 'intermediate' | 'advanced'
export type BreathingIntensity = 'gentle' | 'moderate' | 'energizing'
export type BreathingGoalTag = 'morning' | 'stress' | 'focus' | 'calm' | 'energy' | 'quick'
export type BreathingAccessTier = 'free' | 'pro'

/** Hidden technique ids — not shown in hub (duplicates, weak UX, or unfinished). */
export const BREATHE_HIDDEN_TECHNIQUE_IDS = [
  'kapalabhati',
  'pursed-lip',
  'sama-vritti',
  'sitali',
  'alternate-nostril',
  'lions-breath',
] as const

/** Default session length when none is passed (2 minutes). */
export const BREATHE_DEFAULT_SESSION_SEC = 120

export const BREATHE_DURATION_OPTIONS_SEC = [60, 120, 180, 300] as const

/** Shared breathe imagery under assets/images/breathe/ */
export const BREATHE_IMAGES = {
  hubHero: require('../assets/images/breathe/breathe-hub-hero.webp'),
  programMorning: require('../assets/images/breathe/breathe-program-morning.webp'),
  sessionBg: require('../assets/images/breathe/breathe-session-bg.webp'),
  box: require('../assets/images/breathe/breathe-box.webp'),
  deepCalm: require('../assets/images/breathe/breathe-deep-calm.webp'),
  coherent: require('../assets/images/breathe/breathe-coherent.webp'),
  physiologicalSigh: require('../assets/images/breathe/breathe-physiological-sigh.webp'),
  ujjayi: require('../assets/images/breathe/breathe-ujjayi.webp'),
  pursedLip: require('../assets/images/breathe/breathe-pursed-lip.webp'),
  diaphragmatic: require('../assets/images/breathe/breathe-diaphragmatic.webp'),
  alternateNostril: require('../assets/images/breathe/breathe-alternate-nostril.webp'),
  bhramari: require('../assets/images/breathe/breathe-bhramari.webp'),
  longExhale: require('../assets/images/breathe/breathe-long-exhale.webp'),
  lionsBreath: require('../assets/images/breathe/breathe-lions-breath.webp'),
  samaVritti: require('../assets/images/breathe/breathe-coherent.webp'),
  kapalabhati: require('../assets/images/breathe/breathe-lions-breath.webp'),
  sitali: require('../assets/images/breathe/breathe-deep-calm.webp'),
} as const

export type BreathingTechnique = {
  id: string
  name: string
  description: string
  benefit: string
  useWhen: string
  steps: [number, number, number, number]
  timingLabel: string
  stepLabels?: [string, string, string, string]
  /** Override audio cue per phase slot (inhale / hold / exhale). Empty string = no sound for that slot. */
  stepAudioIds?: [
    BreathingAudioId | '',
    BreathingAudioId | '',
    BreathingAudioId | '',
    BreathingAudioId | ''
  ]
  level: BreathingLevel
  intensity: BreathingIntensity
  defaultDurationSec: number
  /** @deprecated Use defaultDurationSec */
  suggestedDurationSec: number
  image: ImageSourcePropType
  isPopular: boolean
  tags: BreathingGoalTag[]
  safetyNote?: string
  proTip?: string
  featuredOrder?: number
  /** When false, technique is omitted from hub, programs, and deep links. */
  visible: boolean
  /** Monetization tier — all visible techniques are free while paywall is off. */
  accessTier: BreathingAccessTier
}

export type MorningRoutineStep = {
  order: number
  techniqueId: string
  durationSec: number
  label: string
}

export type QuickStartPreset = {
  id: string
  title: string
  subtitle: string
  techniqueId: string
  durationSec: number
  accentColor: string
}

export type BreatheGoalChip = {
  id: string
  label: string
}

export type BreathProgramStep = {
  techniqueId: string
  durationSec: number
  label: string
}

export type BreathProgram = {
  id: string
  title: string
  subtitle: string
  durationLabel: string
  accentColor: string
  image: ImageSourcePropType
  steps: BreathProgramStep[]
}

export const LEVEL_LABELS: Record<BreathingLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

export const BREATHE_GOAL_CHIPS: BreatheGoalChip[] = [
  { id: 'all', label: 'All' },
  { id: 'calm', label: 'Calm' },
  { id: 'focus', label: 'Focus' },
  { id: 'energy', label: 'Energy' },
  { id: 'morning', label: 'Morning' },
  { id: 'quick', label: 'Quick' },
]

export const QUICK_START_PRESETS: QuickStartPreset[] = [
  {
    id: 'coherent-60',
    title: 'Soft rest',
    subtitle: '1 min · even mood',
    techniqueId: 'coherent',
    durationSec: 60,
    accentColor: '#1E6B57',
  },
  {
    id: 'box-120',
    title: 'Box breathing',
    subtitle: '2 min · steady focus',
    techniqueId: 'box',
    durationSec: 120,
    accentColor: '#3D8F75',
  },
  {
    id: 'deep-calm-120',
    title: '4-7-8',
    subtitle: '2 min · sleep wind-down',
    techniqueId: 'deep-calm',
    durationSec: 120,
    accentColor: '#0E2A24',
  },
]

export const MORNING_ROUTINE = {
  id: 'morning' as const,
  title: 'Morning reset',
  subtitle: '2 steps · about 4 minutes before your first meeting',
  image: BREATHE_IMAGES.programMorning,
  steps: [
    {
      order: 1,
      techniqueId: 'box',
      durationSec: 120,
      label: 'Step 1 — steady your breath (2 min)',
    },
    {
      order: 2,
      techniqueId: 'coherent',
      durationSec: 120,
      label: 'Step 2 — even rhythm for calm focus (2 min)',
    },
  ] as MorningRoutineStep[],
}

const TECHNIQUES: BreathingTechnique[] = [
  {
    id: 'box',
    name: 'Box breathing',
    description: 'Equal inhale, hold, exhale, hold. A simple count to steady your breath.',
    benefit: 'Steady focus when nerves run high',
    useWhen: 'Before a meeting or tough conversation',
    steps: [4000, 4000, 4000, 4000],
    timingLabel: '4-4-4-4',
    level: 'beginner',
    intensity: 'moderate',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.box,
    isPopular: true,
    tags: ['morning', 'focus', 'stress'],
    featuredOrder: 1,
    proTip: 'Count silently at your own pace if four seconds feels long.',
    safetyNote: 'Holds may feel strong at first — shorten counts if needed.',
    visible: true,
    accessTier: 'free',
  },
  {
    id: 'deep-calm',
    name: '4-7-8',
    description:
      'Inhale for 4, hold for 7, exhale for 8. A longer out-breath for sleep and evening calm.',
    benefit: 'Sleep and evening wind-down',
    useWhen: 'Bedtime or when you want to settle for the night',
    steps: [4000, 7000, 8000, 0],
    timingLabel: '4-7-8',
    level: 'intermediate',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.deepCalm,
    isPopular: true,
    tags: ['calm', 'stress'],
    safetyNote: 'Holds may feel strong at first — skip the hold if you feel lightheaded.',
    visible: true,
    accessTier: 'pro',
  },
  {
    id: 'coherent',
    name: 'Coherent breath',
    description: 'Even breath in and out, about five and a half seconds each way — no holds.',
    benefit: 'Even rhythm for balanced mood',
    useWhen: 'Mid-day slump or when mood feels uneven',
    steps: [5500, 0, 5500, 0],
    timingLabel: '5.5s in · 5.5s out',
    level: 'beginner',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.coherent,
    isPopular: true,
    tags: ['morning', 'focus', 'energy'],
    featuredOrder: 2,
    visible: true,
    accessTier: 'free',
  },
  {
    id: 'physiological-sigh',
    name: 'Physiological sigh',
    description: 'Two quick inhales, one long sigh out. Works in under a minute.',
    benefit: 'Fast relief from stress spikes',
    useWhen: 'Sudden stress or overwhelm',
    steps: [1200, 1200, 5500, 0],
    timingLabel: '2 quick in · long sigh out',
    stepLabels: ['Inhale', 'Inhale more', 'Sigh out', ''],
    stepAudioIds: ['inhale', 'inhale', 'sighOut', ''],
    level: 'beginner',
    intensity: 'gentle',
    defaultDurationSec: 60,
    suggestedDurationSec: 60,
    image: BREATHE_IMAGES.physiologicalSigh,
    isPopular: true,
    tags: ['quick', 'stress'],
    featuredOrder: 0,
    visible: true,
    accessTier: 'free',
  },
  {
    id: 'ujjayi',
    name: 'Ujjayi',
    description:
      'Soft ocean sound in the throat. Inhale, a short hold, then a longer ocean exhale — different from even coherent breathing.',
    benefit: 'Quiet focus with ocean breath',
    useWhen: 'Deep work when you want a soft sound cue',
    steps: [4000, 2000, 6000, 0],
    timingLabel: '4s in · 2s hold · 6s ocean out',
    level: 'intermediate',
    intensity: 'moderate',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.ujjayi,
    isPopular: true,
    tags: ['focus', 'calm'],
    proTip: 'Slight constriction in the throat creates the ocean sound — keep it subtle.',
    visible: true,
    accessTier: 'pro',
  },
  {
    id: 'pursed-lip',
    name: 'Pursed-lip',
    description: 'In through the nose, slow out through gently pursed lips.',
    benefit: 'Slows racing breath on the go',
    useWhen: 'Walking to a meeting or between floors',
    steps: [2000, 0, 4000, 0],
    timingLabel: '2s in · 4s out',
    level: 'beginner',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.pursedLip,
    isPopular: false,
    tags: ['stress', 'quick'],
    visible: false,
    accessTier: 'pro',
  },
  {
    id: 'diaphragmatic',
    name: 'Diaphragmatic',
    description: 'Belly rises on inhale, slow exhale. Hand on belly optional.',
    benefit: 'Soften tight chest and shoulders',
    useWhen: 'After long typing or back-to-back calls',
    steps: [4000, 0, 6000, 0],
    timingLabel: '4s in · 6s out (belly)',
    level: 'beginner',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.diaphragmatic,
    isPopular: false,
    tags: ['calm', 'stress'],
    visible: true,
    accessTier: 'pro',
  },
  {
    id: 'alternate-nostril',
    name: 'Balanced breath',
    description: 'Even four-phase rhythm. Imagine switching nostrils each round if you like.',
    benefit: 'Balance and pre-meeting calm',
    useWhen: 'Presentation nerves or decision fatigue',
    steps: [4000, 4000, 4000, 4000],
    timingLabel: '4-4-4-4 balanced',
    level: 'advanced',
    intensity: 'moderate',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.alternateNostril,
    isPopular: false,
    tags: ['focus', 'stress'],
    safetyNote: 'Holds may feel strong at first — shorten counts if needed.',
    proTip:
      'Alternate nostrils with your fingers if comfortable, or breathe evenly without blocking.',
    visible: false,
    accessTier: 'pro',
  },
  {
    id: 'bhramari',
    name: 'Bhramari (Bee hum)',
    description:
      'Short inhale, then a long gentle hum on the exhale. Fingers lightly on ears if you have privacy.',
    benefit: 'Quiet a busy mind with a soft hum',
    useWhen: 'After a difficult conversation, in a private space',
    steps: [3000, 0, 8000, 0],
    timingLabel: '3s in · 8s hum out',
    stepLabels: ['Inhale', '', 'Hum', ''],
    stepAudioIds: ['inhale', '', 'hum', ''],
    level: 'advanced',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.bhramari,
    isPopular: false,
    tags: ['calm', 'stress'],
    safetyNote: 'Best in a private space — humming is audible to others nearby.',
    visible: true,
    accessTier: 'pro',
  },
  {
    id: 'long-exhale',
    name: 'Long exhale',
    description:
      'Short inhale, longer exhale (about 1:2). Helps when breath feels shallow or tight.',
    benefit: 'Ease anxiety without a hold',
    useWhen: 'High-pressure deadlines or conflict',
    steps: [3000, 0, 6000, 0],
    timingLabel: '3s in · 6s out',
    level: 'intermediate',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.longExhale,
    isPopular: false,
    tags: ['stress', 'calm'],
    visible: true,
    accessTier: 'pro',
  },
  {
    id: 'lions-breath',
    name: "Lion's breath",
    description: 'Sharp exhale through the mouth. Best in a private space.',
    benefit: 'Releases jaw and face tension',
    useWhen: 'Quick reset in a quiet room',
    steps: [3000, 0, 4000, 0],
    timingLabel: 'In nose · out mouth',
    stepLabels: ['Inhale', '', 'Ha!', ''],
    stepAudioIds: ['inhale', '', 'ha', ''],
    level: 'advanced',
    intensity: 'energizing',
    defaultDurationSec: 60,
    suggestedDurationSec: 60,
    image: BREATHE_IMAGES.lionsBreath,
    isPopular: false,
    tags: ['quick', 'stress'],
    safetyNote: 'Use in a private space — the exhale is audible.',
    visible: false,
    accessTier: 'pro',
  },
  {
    id: 'sama-vritti',
    name: 'Sama Vritti',
    description: 'Equal length in and out — a steady anchor for attention and calm.',
    benefit: 'Steady focus and even mood',
    useWhen: 'When the mind feels scattered',
    steps: [4000, 0, 4000, 0],
    timingLabel: '4s in · 4s out',
    level: 'beginner',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.samaVritti,
    isPopular: false,
    tags: ['focus', 'calm'],
    featuredOrder: 3,
    proTip: 'Match the length of your inhale to your exhale — use a silent count if helpful.',
    visible: false,
    accessTier: 'pro',
  },
  {
    id: 'sitali',
    name: 'Sitali (Cooling breath)',
    description:
      'Inhale through a rolled tongue or pursed lips, long slow exhale. Cools the body and mind.',
    benefit: 'Cools heated emotions',
    useWhen: 'After conflict or feeling overheated',
    steps: [4000, 0, 6000, 0],
    timingLabel: 'Cool in · long out',
    level: 'intermediate',
    intensity: 'gentle',
    defaultDurationSec: 120,
    suggestedDurationSec: 120,
    image: BREATHE_IMAGES.sitali,
    isPopular: false,
    tags: ['calm', 'stress'],
    safetyNote: 'Skip if you have asthma, low blood pressure, or feel dizzy.',
    proTip: 'Roll the tongue into a tube if comfortable, or breathe through pursed lips instead.',
    visible: false,
    accessTier: 'pro',
  },
  {
    id: 'kapalabhati',
    name: 'Kapalabhati',
    description:
      'Passive inhale, active exhale — short belly pumps. Energizing and clearing. Start gently.',
    benefit: 'Clears mental fog and wakes the body',
    useWhen: 'Morning sluggishness or before creative work',
    steps: [500, 0, 500, 0],
    timingLabel: 'Passive in · sharp out',
    level: 'advanced',
    intensity: 'energizing',
    defaultDurationSec: 60,
    suggestedDurationSec: 60,
    image: BREATHE_IMAGES.kapalabhati,
    isPopular: false,
    tags: ['energy', 'morning'],
    safetyNote:
      'Not during pregnancy, high blood pressure, hernia, or if dizzy. Stop if lightheaded.',
    proTip: 'Keep the inhale passive — only the exhale is active. Start with 20–30 pumps.',
    visible: false,
    accessTier: 'pro',
  },
]

export const BREATH_PROGRAMS: BreathProgram[] = [
  {
    id: 'morning-clarity',
    title: 'Morning clarity',
    subtitle: 'Wake up, steady the mind, then find an even rhythm',
    durationLabel: '5 min · 3 techniques',
    accentColor: '#1E6B57',
    image: BREATHE_IMAGES.programMorning,
    steps: [
      {
        techniqueId: 'physiological-sigh',
        durationSec: 60,
        label: 'Physiological sigh · 1 min',
      },
      {
        techniqueId: 'box',
        durationSec: 120,
        label: 'Box breathing · 2 min',
      },
      {
        techniqueId: 'coherent',
        durationSec: 120,
        label: 'Coherent breath · 2 min',
      },
    ],
  },
  {
    id: 'deep-calm-stack',
    title: 'Deep calm',
    subtitle: 'Layered wind-down for evening or high stress',
    durationLabel: '6 min · 3 techniques',
    accentColor: '#0E2A24',
    image: BREATHE_IMAGES.deepCalm,
    steps: [
      {
        techniqueId: 'diaphragmatic',
        durationSec: 120,
        label: 'Diaphragmatic · 2 min',
      },
      {
        techniqueId: 'deep-calm',
        durationSec: 120,
        label: '4-7-8 · 2 min',
      },
      {
        techniqueId: 'long-exhale',
        durationSec: 120,
        label: 'Long exhale · 2 min',
      },
    ],
  },
  {
    id: 'focus-sprint',
    title: 'Focus sprint',
    subtitle: 'Clear the spike, then hold calm focus with ocean breath',
    durationLabel: '5 min · 3 techniques',
    accentColor: '#3D8F75',
    image: BREATHE_IMAGES.ujjayi,
    steps: [
      {
        techniqueId: 'physiological-sigh',
        durationSec: 60,
        label: 'Physiological sigh · 1 min',
      },
      {
        techniqueId: 'ujjayi',
        durationSec: 120,
        label: 'Ujjayi · 2 min',
      },
      {
        techniqueId: 'coherent',
        durationSec: 120,
        label: 'Coherent breath · 2 min',
      },
    ],
  },
]

export function getTechniqueByIdRaw(id: string): BreathingTechnique | undefined {
  return TECHNIQUES.find((t) => t.id === id)
}

export function getVisibleTechniques(): BreathingTechnique[] {
  return TECHNIQUES.filter((t) => t.visible)
}

/** All visible techniques — hub-facing catalog (8 techniques). */
export function getAllTechniques(): BreathingTechnique[] {
  return getVisibleTechniques()
}

/** Default free ids while paywall is off: every visible technique. */
export function getBreatheFreeTechniqueIds(): string[] {
  return getVisibleTechniques().map((t) => t.id)
}

/** Preview techniques when the membership paywall is on. */
export function getBreathePaywallFreeIds(): string[] {
  return getVisibleTechniques()
    .filter((t) => t.accessTier === 'free')
    .map((t) => t.id)
}

export function getPopularTechniques(): BreathingTechnique[] {
  return getVisibleTechniques().filter((t) => t.isPopular)
}

export function getTechniqueById(id: string): BreathingTechnique | undefined {
  const t = getTechniqueByIdRaw(id)
  return t?.visible ? t : undefined
}

export function getTechniquesByLevel(level: BreathingLevel): BreathingTechnique[] {
  return getVisibleTechniques()
    .filter((t) => t.level === level)
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
}

const byIds = (ids: string[]) =>
  ids.map((id) => getTechniqueById(id)).filter((t): t is BreathingTechnique => t != null)

/** Hub "Start here" carousel order — free-tier only so guests are not baited. */
export function getStartHereTechniques(): BreathingTechnique[] {
  return byIds(['box', 'coherent', 'physiological-sigh'])
}

/** Hub intermediate carousel order. */
export function getHubIntermediateTechniques(): BreathingTechnique[] {
  return byIds(['ujjayi', 'deep-calm', 'long-exhale'])
}

/** Hub advanced carousel order. */
export function getHubAdvancedTechniques(): BreathingTechnique[] {
  return byIds(['bhramari'])
}

export function getBeginnerTechniques(): BreathingTechnique[] {
  return getTechniquesByLevel('beginner')
}

export function getIntermediateTechniques(): BreathingTechnique[] {
  return getTechniquesByLevel('intermediate')
}

export function getAdvancedTechniques(): BreathingTechnique[] {
  return getTechniquesByLevel('advanced')
}

export function getTechniquesByTag(tag: BreathingGoalTag): BreathingTechnique[] {
  return getVisibleTechniques().filter((t) => t.tags.includes(tag))
}

/** Goal chip filter — "calm" includes stress-tagged techniques. */
export function getTechniquesByGoalChip(chipId: string): BreathingTechnique[] {
  if (chipId === 'all') {
    return getAllTechniques()
  }
  if (chipId === 'calm') {
    return getVisibleTechniques().filter(
      (t) => t.tags.includes('calm') || t.tags.includes('stress')
    )
  }
  const tag = chipId as BreathingGoalTag
  return getTechniquesByTag(tag)
}

export function getQuickStartPresets(): QuickStartPreset[] {
  return [...QUICK_START_PRESETS]
}

export function getMorningRoutineTechniques(): BreathingTechnique[] {
  return MORNING_ROUTINE.steps
    .map((s) => getTechniqueById(s.techniqueId))
    .filter((t): t is BreathingTechnique => t != null)
}

export function getMorningRoutineStep(index: number): MorningRoutineStep | undefined {
  return MORNING_ROUTINE.steps[index]
}

export function techniqueToFavoritePayload(t: BreathingTechnique) {
  return {
    id: t.id,
    name: t.name,
    subtitle: t.benefit,
    timingLabel: t.timingLabel,
  }
}

export function formatBreatheDuration(sec: number): string {
  if (sec < 60) {
    return `${sec}s`
  }
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s === 0 ? `${m} min` : `${m}:${s < 10 ? '0' : ''}${s}`
}

/** Approximate breath cycles for session hint in player. */
export function estimateBreathsInSession(
  technique: BreathingTechnique,
  durationSec: number
): number {
  const cycleMs = technique.steps.reduce((sum, ms) => sum + ms, 0)
  if (cycleMs <= 0) {
    return 0
  }
  return Math.max(1, Math.round((durationSec * 1000) / cycleMs))
}

export function getBreathProgramById(id: string): BreathProgram | undefined {
  return BREATH_PROGRAMS.find((p) => p.id === id)
}

export function getAllBreathPrograms(): BreathProgram[] {
  return [...BREATH_PROGRAMS]
}

/** Suggest a related technique (same level, different id). */
export function getSuggestedNextTechnique(currentId: string): BreathingTechnique | undefined {
  const current = getTechniqueById(currentId)
  if (!current) {
    return undefined
  }
  const visible = getVisibleTechniques()
  const sameLevel = visible.filter((t) => t.level === current.level && t.id !== currentId)
  if (sameLevel.length > 0) {
    return sameLevel[0]
  }
  return visible.find((t) => t.id !== currentId)
}
