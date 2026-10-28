/**
 * Sleep kit logic — on-device only. After-night-shift plan and the simple sleep log summary.
 * General sleep-hygiene guidance, not medical advice.
 */
export interface SleepEntry {
  day: string
  at: number
  /** Hours slept, 0-14, half-hour steps. */
  hours: number
  /** 1 rough · 2 okay · 3 rested */
  quality: 1 | 2 | 3
}

export function fmtClock(min: number): string {
  const m = ((min % 1440) + 1440) % 1440
  const h = Math.floor(m / 60)
  const mm = m % 60
  return `${h % 12 === 0 ? 12 : h % 12}:${String(mm).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export interface PlanStep {
  at: string
  title: string
  detail: string
}

/** A day-sleep plan for after a night shift ending at `endMin` (minutes after midnight). */
export function nightShiftPlan(endMin: number, commuteMin = 30): PlanStep[] {
  const home = endMin + commuteMin
  const sleep = home + 45
  const wake = sleep + 7 * 60
  return [
    {
      at: fmtClock(endMin - 120),
      title: 'Last coffee or tea',
      detail:
        'Stop caffeine two hours before you leave, so it is not still awake in you at bedtime.',
    },
    {
      at: fmtClock(endMin),
      title: 'Sunglasses on the way home',
      detail:
        'Morning light tells your body it is daytime. Keep it out of your eyes on the commute.',
    },
    {
      at: fmtClock(home),
      title: 'Light snack, warm shower',
      detail: 'Something small, not a heavy meal. Phone on silent, notifications off.',
    },
    {
      at: fmtClock(sleep),
      title: 'Lights out',
      detail: 'Dark room, curtains or an eye mask, cool and quiet. Aim for 7 hours.',
    },
    {
      at: fmtClock(wake),
      title: 'Wake and get light',
      detail:
        'Open the curtains or step out for 10 minutes. A short nap before the next shift is fine.',
    },
  ]
}

export function sleepSummary(list: SleepEntry[], now = new Date(), days = 7) {
  const from = now.getTime() - days * 86400000
  const r = list.filter((e) => e.at >= from)
  if (!r.length) return null
  const avg = r.reduce((s, e) => s + e.hours, 0) / r.length
  const rested = r.filter((e) => e.quality === 3).length
  return { nights: r.length, avgHours: Math.round(avg * 10) / 10, rested }
}
