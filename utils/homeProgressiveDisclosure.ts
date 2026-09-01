export type HomeDisclosureTier = 'prescriptionOnly' | 'exploreLink' | 'wellnessScore'

export type HomeDisclosure = {
  tier: HomeDisclosureTier
  daysSinceFirstOpen: number
  showExploreLink: boolean
  showWellnessScore: boolean
  showBuildProgramInExplore: boolean
  showPatternsInProgress: boolean
}

function daysBetween(firstOpenAt: string | null, now = Date.now()): number {
  if (!firstOpenAt) {
    return 0
  }
  const start = new Date(firstOpenAt).getTime()
  if (Number.isNaN(start)) {
    return 0
  }
  return Math.max(0, Math.floor((now - start) / 86_400_000))
}

/** Layered reveal per product spec (days 1–3, 4–6, 7+, 14+, 30+). */
export function getHomeDisclosure(firstOpenAt: string | null, now = Date.now()): HomeDisclosure {
  const days = daysBetween(firstOpenAt, now)
  let tier: HomeDisclosureTier = 'prescriptionOnly'
  if (days >= 7) {
    tier = 'wellnessScore'
  } else if (days >= 4) {
    tier = 'exploreLink'
  }

  return {
    tier,
    daysSinceFirstOpen: days,
    showExploreLink: days >= 4,
    showWellnessScore: days >= 7,
    showBuildProgramInExplore: days >= 14,
    showPatternsInProgress: days >= 30,
  }
}
