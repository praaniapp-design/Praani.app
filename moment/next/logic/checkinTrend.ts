/** Last-7-days trend for the daily check-in, shown in Progress. Pure and on-device only. */
import type { CheckIn } from './checkin'

export interface TrendDay {
  day: string
  label: string
  /** (mood + energy) / 2 on 1..5, or null when no check-in that day. */
  value: number | null
  mood: number | null
  energy: number | null
}

const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const key = (d: Date) => {
  const p = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function last7(list: CheckIn[], now = new Date()): TrendDay[] {
  const byDay = new Map(list.map((c) => [c.day, c]))
  const out: TrendDay[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const k = key(d)
    const c = byDay.get(k)
    out.push({
      day: k,
      label: DOW[d.getDay()],
      value: c ? (c.mood + c.energy) / 2 : null,
      mood: c ? c.mood : null,
      energy: c ? c.energy : null,
    })
  }
  return out
}

/** Average of logged days; null with fewer than 2 check-ins (no guessing from one point). */
export function weekSummary(days: TrendDay[]): {
  avg: number | null
  logged: number
  lowDays: number
} {
  const v = days.filter((d) => d.value !== null).map((d) => d.value as number)
  const lowDays = days.filter((d) => d.mood === 1).length
  return {
    avg: v.length >= 2 ? Math.round((v.reduce((s, x) => s + x, 0) / v.length) * 10) / 10 : null,
    logged: v.length,
    lowDays,
  }
}

/** Very low mood (1 of 5) is the trigger for the one-tap Tele-MANAS link. */
export const needsHelpLink = (mood: number) => mood === 1
