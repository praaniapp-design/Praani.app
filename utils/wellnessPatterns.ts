import type { DailyCheckin } from '../redux/moodSlice'

export type WellnessPatternInsight = {
  id: string
  title: string
  body: string
}

/** Lightweight insights from check-in history (Progress tab, day 30+). */
export function buildWellnessPatternInsights(checkins: DailyCheckin[]): WellnessPatternInsight[] {
  if (checkins.length < 5) {
    return []
  }

  const insights: WellnessPatternInsight[] = []
  const recent = checkins.slice(-14)
  const avgStress = recent.reduce((s, c) => s + c.stress, 0) / Math.max(1, recent.length)
  const highStressDays = recent.filter((c) => c.stress >= 7).length

  if (highStressDays >= 3) {
    insights.push({
      id: 'stress-cluster',
      title: 'Afternoon stress pattern',
      body: `You logged high stress on ${highStressDays} of the last ${recent.length} check-ins. Your home reset defaults to a 90-second physiological sigh in the afternoon.`,
    })
  }

  const needCounts: Record<string, number> = {}
  for (const c of recent) {
    needCounts[c.primaryNeed] = (needCounts[c.primaryNeed] ?? 0) + 1
  }
  const topNeed = Object.entries(needCounts).sort((a, b) => b[1] - a[1])[0]
  if (topNeed) {
    insights.push({
      id: 'top-need',
      title: 'What you ask for most',
      body: `Your top need lately is "${topNeed[0]}" — we prioritize protocols that match that on Home.`,
    })
  }

  if (avgStress <= 4.5) {
    insights.push({
      id: 'steady',
      title: 'Steady week',
      body: 'Stress has been moderate. Home will suggest focus and movement resets during work hours.',
    })
  }

  return insights.slice(0, 3)
}
