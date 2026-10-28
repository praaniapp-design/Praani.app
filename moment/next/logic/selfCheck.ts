/**
 * WHO-5 Wellbeing Index (WHO, free to use) and PHQ-4 (Kroenke et al. 2009, free to use).
 * Honest scoring with plain meanings. Never a diagnosis: a high score always points to Tele-MANAS
 * 14416 and a doctor. Results are saved on this phone only and are never shared with any employer.
 */
export const WHO5_ITEMS = [
  'I have felt cheerful and in good spirits.',
  'I have felt calm and relaxed.',
  'I have felt active and vigorous.',
  'I woke up feeling fresh and rested.',
  'My daily life has been filled with things that interest me.',
] as const

/** 0..5, read as "over the last two weeks". */
export const WHO5_OPTIONS = [
  'At no time',
  'Some of the time',
  'Less than half the time',
  'More than half the time',
  'Most of the time',
  'All of the time',
] as const

export const PHQ4_ITEMS = [
  'Feeling nervous, anxious or on edge',
  'Not being able to stop or control worrying',
  'Little interest or pleasure in doing things',
  'Feeling down, depressed or hopeless',
] as const

/** 0..3, read as "over the last two weeks, how often have you been bothered by". */
export const PHQ4_OPTIONS = [
  'Not at all',
  'Several days',
  'More than half the days',
  'Nearly every day',
] as const

export type Band = 'good' | 'mid' | 'low'

export interface SelfCheckResult {
  kind: 'who5' | 'phq4'
  /** WHO-5: 0..100 percentage. PHQ-4: 0..12 raw. */
  score: number
  max: number
  band: Band
  title: string
  body: string
  /** True when we must show Tele-MANAS 14416 and the see-a-doctor line. */
  seekHelp: boolean
}

const NOT_DX = 'This is a self-check, not a diagnosis.'

export function scoreWho5(answers: number[]): SelfCheckResult {
  if (answers.length !== 5 || answers.some((a) => !Number.isInteger(a) || a < 0 || a > 5)) {
    throw new Error('WHO-5 needs five answers from 0 to 5')
  }
  const raw = answers.reduce((s, a) => s + a, 0)
  const score = raw * 4
  // WHO guidance: a raw score below 13 (below 52%) suggests low wellbeing; 28% or lower is very low.
  if (score <= 28) {
    return {
      kind: 'who5',
      score,
      max: 100,
      band: 'low',
      seekHelp: true,
      title: 'Your wellbeing looks very low right now.',
      body: `${NOT_DX} Scores this low are worth talking through with a doctor or a trained counsellor soon. You do not have to manage this alone.`,
    }
  }
  if (score < 52) {
    return {
      kind: 'who5',
      score,
      max: 100,
      band: 'mid',
      seekHelp: true,
      title: 'Your wellbeing is lower than usual.',
      body: `${NOT_DX} A score under 52 often means it is worth checking in with a doctor, especially if it has lasted a few weeks. Small daily resets can still help while you do.`,
    }
  }
  return {
    kind: 'who5',
    score,
    max: 100,
    band: 'good',
    seekHelp: false,
    title: 'Your wellbeing looks steady.',
    body: `${NOT_DX} Keep the habits that are working. Checking again in two weeks shows you the trend.`,
  }
}

export interface Phq4Result extends SelfCheckResult {
  anxiety: number
  mood: number
}

export function scorePhq4(answers: number[]): Phq4Result {
  if (answers.length !== 4 || answers.some((a) => !Number.isInteger(a) || a < 0 || a > 3)) {
    throw new Error('PHQ-4 needs four answers from 0 to 3')
  }
  const score = answers.reduce((s, a) => s + a, 0)
  const anxiety = answers[0] + answers[1]
  const mood = answers[2] + answers[3]
  // Published cut-offs: 0-2 normal, 3-5 mild, 6-8 moderate, 9-12 severe; either subscale >= 3 is a flag.
  const flag = anxiety >= 3 || mood >= 3
  if (score >= 6 || flag) {
    return {
      kind: 'phq4',
      score,
      max: 12,
      anxiety,
      mood,
      band: 'low',
      seekHelp: true,
      title: 'You have been carrying a lot.',
      body: `${NOT_DX} Answers like these are a good reason to talk with a doctor or counsellor. Tele-MANAS is free, 24 hours, in your language.`,
    }
  }
  if (score >= 3) {
    return {
      kind: 'phq4',
      score,
      max: 12,
      anxiety,
      mood,
      band: 'mid',
      seekHelp: false,
      title: 'Some strain is showing.',
      body: `${NOT_DX} Mild worry or low days are common in busy weeks. Protect sleep, take short resets, and check again in two weeks.`,
    }
  }
  return {
    kind: 'phq4',
    score,
    max: 12,
    anxiety,
    mood,
    band: 'good',
    seekHelp: false,
    title: 'Little sign of worry or low mood.',
    body: `${NOT_DX} Good to know. Check again any time things feel heavier.`,
  }
}

export interface SavedSelfCheck {
  kind: 'who5' | 'phq4'
  at: number
  score: number
  band: Band
}
