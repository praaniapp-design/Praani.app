import type { PrimaryNeed } from '../redux/moodSlice'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { MainStackParamList } from '../types'
import type { DayPhase } from './homeTheme'
import { DAY_PHASE_LABEL } from './homeTheme'
import { getMoodPrescription } from './moodFlowEngine'
import { recommendFromCheckin, recommendFromOnboardingGoal } from './wellnessRecommender'
import type { WellnessRecommendation } from './wellnessRecommender'
import type { OnboardingGoal } from '../redux/moodSlice'
import { flowStepsSummary } from '../data/resetProtocols'
import type { MoodFlow } from '../data/moodFlows'
import {
  requireBreathingTechnique,
  requireEssentialsTrack,
  requireYogaCourse,
} from '../services/billing/requireMembershipAccess'

export type QuickFeeling = 'wired' | 'flat' | 'ok'

export type Prescription = {
  headline: string
  title: string
  benefit: string
  durationLabel: string
  isFirstReset: boolean
  isStressAdaptive: boolean
  stressNote: string | null
  recommendation: WellnessRecommendation
  /** When a check-in exists — trainer Mood Flow for multi-step start */
  moodFlow?: MoodFlow
}

export function quickFeelingToCheckin(feeling: QuickFeeling): {
  primaryNeed: PrimaryNeed
  stress: number
  mood: number
  energy: number
} {
  switch (feeling) {
    // "Wired" = overstimulated — needs to come down, not ramp up.
    case 'wired':
      return { primaryNeed: 'calm', stress: 7, mood: 5, energy: 7 }
    // "Flat" = low energy — needs a gentle lift.
    case 'flat':
      return { primaryNeed: 'energy', stress: 4, mood: 4, energy: 3 }
    default:
      return { primaryNeed: 'clarity', stress: 4, mood: 6, energy: 5 }
  }
}

function formatResetTime(date = new Date()): string {
  const h = date.getHours()
  const m = date.getMinutes()
  const hour12 = h % 12 || 12
  const ampm = h < 12 ? 'am' : 'pm'
  return `${hour12}:${String(m).padStart(2, '0')}${ampm}`
}

function phaseResetLabel(phase: DayPhase): string {
  switch (phase) {
    case 'morning':
      return 'morning reset'
    case 'afternoon':
      return 'afternoon reset'
    case 'evening':
      return 'evening reset'
    default:
      return 'night reset'
  }
}

const COURSE_MINUTES: Record<string, number> = {
  'morning-flow': 12,
  'evening-unwind': 10,
  'energy-quick-8': 8,
  'hip-opener': 15,
  'sleep-evening-10': 10,
}

function durationLabelFromRec(rec: WellnessRecommendation): string {
  const params = rec.params as { durationSec?: number; courseId?: string } | undefined
  if (params?.durationSec) {
    const sec = params.durationSec
    if (sec < 120) {
      return `${sec} seconds`
    }
    const min = Math.round(sec / 60)
    return min === 1 ? '1 minute' : `${min} minutes`
  }
  if (params?.courseId && COURSE_MINUTES[params.courseId]) {
    return `${COURSE_MINUTES[params.courseId]} minutes`
  }
  return 'A few minutes'
}

/** Home prioritizes desk resets (breathe) over opening the sound library. */
function applyHomePrescriptionBias(
  rec: WellnessRecommendation,
  primaryNeed: PrimaryNeed,
  stress: number | null
): WellnessRecommendation {
  if (rec.route !== 'SoundTherapy') {
    return rec
  }
  if (primaryNeed === 'rest' && (stress ?? 0) < 7) {
    return rec
  }
  if (primaryNeed === 'focus' && (stress ?? 0) < 8) {
    return {
      title: 'Box breathing',
      subtitle: '2 minutes · steady focus when you need it',
      route: 'BreathingSession',
      params: { techniqueId: 'box', durationSec: 120 },
    }
  }
  if ((stress ?? 0) >= 7 || primaryNeed === 'calm') {
    return {
      title: 'Physiological sigh',
      subtitle: '1 minute · settle a stress spike',
      route: 'BreathingSession',
      params: { techniqueId: 'physiological-sigh', durationSec: 60 },
    }
  }
  return rec
}

function benefitCopy(rec: WellnessRecommendation, stress: number | null): string {
  if (stress != null && stress >= 8) {
    return 'Two stacked inhales, one long sigh. The quickest way to slow things down.'
  }
  const courseId = (rec.params as { courseId?: string } | undefined)?.courseId
  if (rec.route === 'GuidedSession') {
    if (courseId === 'morning-flow') {
      return 'Wake the body gently. Standing poses, no mat needed.'
    }
    if (courseId === 'evening-unwind') {
      return 'Release the day. Floor stretches before sleep.'
    }
    if (courseId === 'energy-quick-8') {
      return 'Eight minutes of standing movement to wake up.'
    }
    return 'Guided movement. Reset the body in minutes.'
  }
  if (rec.route === 'BreathingSession') {
    const id = (rec.params as { techniqueId?: string } | undefined)?.techniqueId
    if (id === 'physiological-sigh') {
      return 'Two stacked inhales, one long sigh. The quickest way to slow things down.'
    }
    if (id === 'box') {
      return 'Steadies racing thoughts before any meeting.'
    }
    if (id === 'long-exhale') {
      return 'A longer exhale eases the body toward calm.'
    }
    return 'A short breathing reset. Under 2 minutes.'
  }
  if (rec.route === 'SoundTherapy') {
    return 'Focus without leaving your desk.'
  }
  return 'One session. No decisions.'
}

export function buildPrescription(input: {
  phase: DayPhase
  hour: number
  todayStress: number | null
  todayPrimaryNeed: PrimaryNeed | null
  todayEnergy?: number | null
  todayMood?: number | null
  checkinCount: number
  onboardingGoal: OnboardingGoal | null
  isFirstHomeVisit: boolean
}): Prescription {
  const {
    phase,
    hour,
    todayStress,
    todayPrimaryNeed,
    todayEnergy,
    todayMood,
    checkinCount,
    onboardingGoal,
    isFirstHomeVisit,
  } = input

  const stress = todayStress
  const need = todayPrimaryNeed ?? 'clarity'
  const usePersonalized = checkinCount >= 3 || todayStress != null

  let rec: WellnessRecommendation
  let moodFlow: MoodFlow | undefined

  if (usePersonalized && (todayStress != null || todayPrimaryNeed != null)) {
    const rx = getMoodPrescription({
      checkin: {
        primaryNeed: need,
        stress: stress ?? 5,
        energy: todayEnergy ?? 5,
        mood: todayMood ?? 5,
      },
      hour,
    })
    moodFlow = rx.flow
    rec = applyHomePrescriptionBias(rx.quick, need, stress)
  } else if (onboardingGoal) {
    rec = applyHomePrescriptionBias(recommendFromOnboardingGoal(onboardingGoal), need, stress)
  } else if (phase === 'morning') {
    rec = {
      title: 'Morning flow',
      subtitle: 'Gentle yoga · 12 min to wake the body',
      route: 'GuidedSession',
      params: { courseId: 'morning-flow' },
    }
  } else if (phase === 'afternoon' || (hour >= 11 && hour < 17)) {
    rec = applyHomePrescriptionBias(recommendFromCheckin('calm', stress ?? 6, hour), 'calm', stress)
  } else if (phase === 'evening' || phase === 'night') {
    rec = recommendFromCheckin('rest', stress ?? 5, hour)
  } else {
    rec = applyHomePrescriptionBias(recommendFromCheckin(need, stress ?? 5, hour), need, stress)
  }

  const isStressAdaptive = (stress ?? 0) >= 7
  const timeLabel = formatResetTime()
  const isFirstReset = isFirstHomeVisit && todayStress == null

  let headline: string
  if (isFirstReset) {
    headline = 'Your first reset'
  } else if (moodFlow) {
    headline = moodFlow.title
  } else if (isStressAdaptive) {
    headline = `Your ${timeLabel} reset`
  } else {
    headline = `Your ${phaseResetLabel(phase)} · ${timeLabel}`
  }

  let stressNote: string | null = null
  if (stress != null && stress >= 6) {
    stressNote = `You logged stress ${stress}/10 today — this pick is tuned for that.`
  }

  return {
    headline,
    title: moodFlow?.title ?? rec.title,
    benefit: moodFlow
      ? `${moodFlow.intent} · ${flowStepsSummary(moodFlow.steps)}`
      : benefitCopy(rec, stress),
    durationLabel: moodFlow?.totalMinutesLabel ?? durationLabelFromRec(rec),
    isFirstReset,
    isStressAdaptive,
    stressNote,
    recommendation: rec,
    moodFlow,
  }
}

export function prescriptionGreeting(
  phase: DayPhase,
  displayName: string | null | undefined
): string {
  const base = DAY_PHASE_LABEL[phase]
  const name = displayName?.trim()
  if (!name) {
    return base
  }
  return `${base}, ${name}`
}

export function navigatePrescription(
  navigation: StackNavigationProp<MainStackParamList>,
  rec: WellnessRecommendation
): void {
  if (rec.route === 'BreathingSession' && rec.params) {
    const params = rec.params as MainStackParamList['BreathingSession']
    if (!requireBreathingTechnique(params.techniqueId)) {
      return
    }
    navigation.navigate('BreathingSession', params)
    return
  }
  if (rec.route === 'GuidedSession' && rec.params) {
    const params = rec.params as MainStackParamList['GuidedSession']
    if ('courseId' in params && params.courseId && !requireYogaCourse(params.courseId)) {
      return
    }
    navigation.navigate('GuidedSession', params)
    return
  }
  if (rec.route === 'MeditoPlayer' && rec.params) {
    const params = rec.params as MainStackParamList['MeditoPlayer']
    const trackId = params?.trackId
    if (trackId && !requireEssentialsTrack(trackId)) {
      return
    }
    navigation.navigate('MeditoPlayer', params)
    return
  }
  if (rec.route === 'SoundTherapy') {
    navigation.navigate('SoundTherapy')
    return
  }
  navigation.navigate(rec.route as 'MeditoHome')
}
