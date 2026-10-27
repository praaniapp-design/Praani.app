/** Proof chips — built only from the user's own local reset log. Never invented numbers. */
import type { ResetEntry } from '../state/resetStore'
import { summariseResets } from '../state/resetStore'

export interface Proof {
  id: 'better' | 'count' | 'days'
  text: string
}

/** Distinct local days with a finished reset, counting back from today without a gap. */
export function resetStreak(log: ResetEntry[], now: Date): number {
  const days = new Set(log.map((e) => e.day))
  let n = 0
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const key = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(
      2,
      '0'
    )}`
  if (!days.has(key(d))) {
    d.setDate(d.getDate() - 1)
  } // today not done yet: streak still counts through yesterday
  while (days.has(key(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function proofChips(log: ResetEntry[], now: Date = new Date()): Proof[] {
  const sum = summariseResets(log, null)
  const out: Proof[] = []
  if (sum.answered >= 2) {
    out.push({
      id: 'better',
      text: `You felt better after ${sum.better} of ${sum.answered} resets`,
    })
  } else if (sum.total >= 1) {
    const min = Math.max(1, Math.round(log.reduce((s, e) => s + (e.sec ?? 60), 0) / 60))
    out.push({
      id: 'count',
      text: `${sum.total} ${sum.total === 1 ? 'reset' : 'resets'} done · ${min} min`,
    })
  }
  const streak = resetStreak(log, now)
  if (streak >= 2) {
    out.push({ id: 'days', text: `${streak} days in a row` })
  }
  return out
}
