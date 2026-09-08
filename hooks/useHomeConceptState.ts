import { useMemo } from 'react'
import { useAppSelector } from './useAppSelector'
import { useEntitlements } from './useEntitlements'
import { distinctPracticeDaysInLast7 } from '../engine/dailySessionPicker'
import { isoDay } from '../engine/streakEngine'
import { CUSTOM_FLOW_ID, flowStepsSummary, getResetProtocolById } from '../data/resetProtocols'
import { buildPrescription, prescriptionGreeting } from '../utils/homePrescription'
import { getDayPhase } from '../utils/homeTheme'
import { practiceDayKey } from '../utils/practiceDayKey'

function todayKey(): string {
  return practiceDayKey()
}

export function useHomeConceptState() {
  const { displayName } = useEntitlements()
  const checkins = useAppSelector((s) => s.mood?.dailyCheckins ?? [])
  const onboardingGoal = useAppSelector((s) => s.mood?.onboardingGoal ?? null)
  const customSteps = useAppSelector((s) => s.dailyRoutine.customSteps)
  const customTitle = useAppSelector((s) => s.dailyRoutine.customTitle)
  const preferredFlowId = useAppSelector((s) => s.dailyRoutine.preferredFlowId)
  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const currentStreak = useAppSelector((s) => s.yoga?.currentStreak ?? 0)

  const dayPhase = useMemo(() => getDayPhase(), [])
  const todayCheckin = useMemo(() => checkins.find((c) => c.date === todayKey()), [checkins])

  const minutesToday = useMemo(() => {
    const day = todayKey()
    return completedSessions
      .filter((s) => isoDay(s.completedAt) === day)
      .reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0)
  }, [completedSessions])

  const daysThisWeek = useMemo(
    () => distinctPracticeDaysInLast7(completedSessions),
    [completedSessions]
  )

  const prescription = useMemo(
    () =>
      buildPrescription({
        phase: dayPhase,
        hour: new Date().getHours(),
        todayStress: todayCheckin?.stress ?? null,
        todayPrimaryNeed: todayCheckin?.primaryNeed ?? null,
        todayEnergy: todayCheckin?.energy ?? null,
        todayMood: todayCheckin?.mood ?? null,
        checkinCount: checkins.length,
        onboardingGoal,
        isFirstHomeVisit: false,
      }),
    [dayPhase, todayCheckin, checkins.length, onboardingGoal]
  )

  const greeting = prescriptionGreeting(dayPhase, displayName)
  const goalMinutes = 10
  const ringProgress = Math.min(1, minutesToday / goalMinutes)

  const resetStackSummary = useMemo(() => {
    if (preferredFlowId === CUSTOM_FLOW_ID && customSteps.length > 0) {
      return { title: customTitle, stepsLine: flowStepsSummary(customSteps) }
    }
    const preset = getResetProtocolById(preferredFlowId)
    if (preset) {
      return { title: preset.title, stepsLine: flowStepsSummary(preset.steps) }
    }
    return {
      title: prescription.title,
      stepsLine: prescription.benefit,
    }
  }, [preferredFlowId, customSteps, customTitle, prescription])

  return {
    greeting,
    dayPhase,
    todayCheckin,
    prescription,
    resetStackSummary,
    currentStreak,
    minutesToday,
    goalMinutes,
    ringProgress,
    daysThisWeek,
    completedSessions,
  }
}
