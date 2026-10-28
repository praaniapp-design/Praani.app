/**
 * Two-tap check-in (mood + energy) and the weekly "which days drain you" card. On-device only.
 * The burnout self-check is a reflection, not a test or diagnosis: no scores are called clinical,
 * and heavy answers always show the real-people handoff.
 */
export interface CheckIn {
  day: string
  at: number
  /** 1 (low) to 5 (good). */
  mood: number
  energy: number
  note?: string
}

const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export interface WeekPattern {
  /** Average (mood+energy)/2 per weekday 0..6, null when no check-in that weekday. */
  byDay: (number | null)[]
  drainDay: string | null
  bestDay: string | null
  count: number
}

/** Needs 5+ check-ins over 3+ distinct weekdays before naming a drain day; otherwise null (no guessing). */
export function weekPattern(list: CheckIn[], now = new Date(), days = 28): WeekPattern {
  const from = now.getTime() - days * 86400000
  const recent = list.filter((c) => c.at >= from && c.at <= now.getTime() + 86400000)
  const sum = new Array(7).fill(0)
  const n = new Array(7).fill(0)
  recent.forEach((c) => {
    const d = new Date(c.at).getDay()
    sum[d] += (c.mood + c.energy) / 2
    n[d]++
  })
  const byDay = sum.map((s, i) => (n[i] ? Math.round((s / n[i]) * 10) / 10 : null))
  const seen = byDay.filter((v) => v !== null).length
  let drainDay: string | null = null
  let bestDay: string | null = null
  if (recent.length >= 5 && seen >= 3) {
    let lo = -1
    let hi = -1
    byDay.forEach((v, i) => {
      if (v === null) return
      if (lo < 0 || v < (byDay[lo] as number)) lo = i
      if (hi < 0 || v > (byDay[hi] as number)) hi = i
    })
    if (lo >= 0 && hi >= 0 && (byDay[hi] as number) - (byDay[lo] as number) >= 0.5) {
      drainDay = DOW[lo]
      bestDay = DOW[hi]
    }
  }
  return { byDay, drainDay, bestDay, count: recent.length }
}

export const BURNOUT_QS = [
  'I feel drained before the workday even starts.',
  'I feel distant or cynical about work I used to care about.',
  'Small tasks feel much harder than they used to.',
  'I struggle to switch off from work in the evening.',
  'My sleep has been worse because of work.',
  'I have little energy left for people I care about.',
] as const

/** 0 Never · 1 Sometimes · 2 Often · 3 Almost always */
export type Freq = 0 | 1 | 2 | 3

export interface Reflection {
  level: 'light' | 'stretched' | 'heavy'
  title: string
  body: string
  /** Always offer real people when heavy, or when any answer is "almost always" on 3+ items. */
  handoff: boolean
}

export function reflect(answers: Freq[]): Reflection {
  const total = answers.reduce<number>((s, a) => s + a, 0)
  const always = answers.filter((a) => a === 3).length
  if (total >= 12 || always >= 3) {
    return {
      level: 'heavy',
      title: 'You are carrying a lot right now.',
      body: 'This is a reflection, not a diagnosis. What you describe is worth talking through with a doctor or counsellor, not only managing alone. Small daily resets still help while you do.',
      handoff: true,
    }
  }
  if (total >= 6) {
    return {
      level: 'stretched',
      title: 'You sound stretched.',
      body: 'This is a reflection, not a diagnosis. Protect your evenings and sleep this week, and use Close my day to leave work at work. If it keeps building, talk to someone you trust.',
      handoff: always >= 2,
    }
  }
  return {
    level: 'light',
    title: 'You seem to be coping.',
    body: 'This is a reflection, not a diagnosis. Keep the small habits that are working, and check in again in a couple of weeks.',
    handoff: false,
  }
}
