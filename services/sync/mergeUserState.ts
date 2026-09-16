import type { CompletedSession } from '../../data/yoga-types'
import type { HabitsState } from '../../redux/habitsSlice'
import type { Journey, JourneyState } from '../../redux/journeySlice'
import type { MoodState } from '../../redux/moodSlice'
import type { YogaState } from '../../redux/yogaSlice'
import type { WellnessCoachState, ChallengeProgressEntry } from '../../redux/wellnessCoachSlice'

function sessionKey(s: CompletedSession): string {
  return `${s.completedAt}|${s.courseId}|${s.modality ?? 'yoga'}|${s.durationMinutes}`
}

function unionStrings(a: string[] | undefined, b: string[] | undefined): string[] {
  return [...new Set([...(a ?? []), ...(b ?? [])])]
}

function mergeYoga(local: YogaState, cloud: Partial<YogaState>): YogaState {
  const byKey = new Map<string, CompletedSession>()
  for (const s of local.completedSessions ?? []) {
    byKey.set(sessionKey(s), s)
  }
  for (const s of cloud.completedSessions ?? []) {
    const k = sessionKey(s)
    if (!byKey.has(k)) {
      byKey.set(k, s)
    }
  }
  const completedSessions = Array.from(byKey.values()).sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt)
  )
  const totalMinutesPracticed = completedSessions.reduce(
    (sum, s) => sum + (s.durationMinutes ?? 0),
    0
  )
  const lastPracticeDay =
    [local.lastPracticeDay, cloud.lastPracticeDay].filter(Boolean).sort().at(-1) ?? null
  const currentStreak = Math.max(local.currentStreak ?? 0, cloud.currentStreak ?? 0)

  return {
    ...local,
    ...cloud,
    completedSessions,
    totalMinutesPracticed,
    lastPracticeDay,
    currentStreak,
    favoriteCourseIds: unionStrings(local.favoriteCourseIds, cloud.favoriteCourseIds),
    badgesEarned: unionStrings(local.badgesEarned, cloud.badgesEarned) as YogaState['badgesEarned'],
    preferredGoals:
      (cloud.preferredGoals?.length ? cloud.preferredGoals : local.preferredGoals) ??
      local.preferredGoals,
    recentCourseIds: unionStrings(cloud.recentCourseIds, local.recentCourseIds).slice(0, 8),
    activeProgram: cloud.activeProgram ?? local.activeProgram,
    dailyDismissedDay: cloud.dailyDismissedDay ?? local.dailyDismissedDay,
  }
}

function mergeHabits(local: HabitsState, cloud: Partial<HabitsState>): HabitsState {
  const byId = new Map(local.habits.map((h) => [h.id, h]))
  for (const h of cloud.habits ?? []) {
    const existing = byId.get(h.id)
    if (!existing) {
      byId.set(h.id, h)
      continue
    }
    // Prefer archived=false if either side still has it active.
    byId.set(h.id, {
      ...existing,
      ...h,
      archived: existing.archived && h.archived,
    })
  }
  const completions: Record<string, string[]> = { ...local.completions }
  for (const [habitId, days] of Object.entries(cloud.completions ?? {})) {
    completions[habitId] = unionStrings(completions[habitId], days)
  }
  return {
    habits: Array.from(byId.values()),
    completions,
  }
}

function mergeJourneys(local: JourneyState, cloud: Partial<JourneyState>): JourneyState {
  const byId = new Map<string, Journey>(local.journeys.map((j) => [j.id, j]))
  for (const j of cloud.journeys ?? []) {
    const existing = byId.get(j.id)
    if (!existing || (j.createdAt ?? 0) >= (existing.createdAt ?? 0)) {
      byId.set(j.id, j)
    }
  }
  const journeys = Array.from(byId.values())
  const activeJourneyId =
    cloud.activeJourneyId && journeys.some((j) => j.id === cloud.activeJourneyId)
      ? cloud.activeJourneyId
      : local.activeJourneyId && journeys.some((j) => j.id === local.activeJourneyId)
      ? local.activeJourneyId
      : journeys[0]?.id ?? null
  return { journeys, activeJourneyId }
}

function mergeMood(local: MoodState, cloud: Partial<MoodState>): MoodState {
  const checkinsByDate = new Map(local.dailyCheckins.map((c) => [c.date, c]))
  for (const c of cloud.dailyCheckins ?? []) {
    checkinsByDate.set(c.date, c)
  }
  const logKey = (l: MoodState['sessionMoodLogs'][number]) => `${l.date}|${l.emoji}|${l.modality}`
  const logs = new Map(local.sessionMoodLogs.map((l) => [logKey(l), l]))
  for (const l of cloud.sessionMoodLogs ?? []) {
    logs.set(logKey(l), l)
  }
  return {
    onboardingGoal: cloud.onboardingGoal ?? local.onboardingGoal,
    onboardingExperience: cloud.onboardingExperience ?? local.onboardingExperience,
    onboardingComplete: Boolean(cloud.onboardingComplete || local.onboardingComplete),
    dailyCheckins: Array.from(checkinsByDate.values()).sort((a, b) => a.date.localeCompare(b.date)),
    sessionMoodLogs: Array.from(logs.values()),
  }
}

function mergeMeditation(
  local: Record<string, unknown>,
  cloud: Record<string, unknown>
): Record<string, unknown> {
  const localActivity = (local.activity as Record<string, { duration?: number }>) ?? {}
  const cloudActivity = (cloud.activity as Record<string, { duration?: number }>) ?? {}
  const activity: Record<string, { duration: number }> = {}
  for (const key of new Set([...Object.keys(localActivity), ...Object.keys(cloudActivity)])) {
    const a = localActivity[key]?.duration ?? 0
    const b = cloudActivity[key]?.duration ?? 0
    activity[key] = { duration: Math.max(a, b) }
  }
  const filepaths = unionStrings(
    local.filepaths as string[] | undefined,
    cloud.filepaths as string[] | undefined
  )
  return {
    ...local,
    ...cloud,
    activity,
    filepaths,
  }
}

/**
 * Merge cloud payload into local slice state so offline practice is not dropped
 * when a newer cloud row arrives (last-write-wins full replace).
 */
export function mergeSliceState(
  slice: string,
  local: unknown,
  cloud: Record<string, unknown>
): Record<string, unknown> {
  switch (slice) {
    case 'yoga':
      return mergeYoga(local as YogaState, cloud as Partial<YogaState>) as unknown as Record<
        string,
        unknown
      >
    case 'habits':
      return mergeHabits(local as HabitsState, cloud as Partial<HabitsState>) as unknown as Record<
        string,
        unknown
      >
    case 'journey':
      return mergeJourneys(
        local as JourneyState,
        cloud as Partial<JourneyState>
      ) as unknown as Record<string, unknown>
    case 'mood':
      return mergeMood(local as MoodState, cloud as Partial<MoodState>) as unknown as Record<
        string,
        unknown
      >
    case 'meditation':
      return mergeMeditation(local as Record<string, unknown>, cloud)
    case 'wellnessCoach':
      return mergeWellnessCoach(
        local as WellnessCoachState,
        cloud as Partial<WellnessCoachState>
      ) as unknown as Record<string, unknown>
    default:
      // dailyRoutine / homePrefs: still last-write-wins (no append-only lists)
      return cloud
  }
}

function mergeWellnessCoach(
  local: WellnessCoachState,
  cloud: Partial<WellnessCoachState>
): WellnessCoachState {
  // dayCompleteDates: union of both sides (append-only, never lose local sessions)
  const allDates = [
    ...new Set([...(local.dayCompleteDates ?? []), ...(cloud.dayCompleteDates ?? [])]),
  ]
    .sort()
    .slice(-365)

  // challengeProgress: merge per-challenge, unioning completedDayNumbers
  const mergedProgress: Record<string, ChallengeProgressEntry> = {
    ...(local.challengeProgress ?? {}),
  }
  for (const [id, entry] of Object.entries(cloud.challengeProgress ?? {})) {
    const existing = mergedProgress[id]
    if (!existing) {
      mergedProgress[id] = entry
    } else {
      mergedProgress[id] = {
        startedOn: existing.startedOn < entry.startedOn ? existing.startedOn : entry.startedOn,
        completedDayNumbers: [
          ...new Set([...existing.completedDayNumbers, ...entry.completedDayNumbers]),
        ],
      }
    }
  }

  return {
    ...local,
    ...cloud,
    dayCompleteDates: allDates,
    challengeProgress: mergedProgress,
    // Prefer local activeChallengeId if set (user just started something offline)
    activeChallengeId: local.activeChallengeId ?? cloud.activeChallengeId ?? null,
  }
}
