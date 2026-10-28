/**
 * Monthly recap range. In the first three days of a month the recap shows the whole previous month
 * (that is when the monthly push arrives); otherwise this month to date.
 */
const DAY = 86400000
function target(now: Date): { y: number; m: number; full: boolean } {
  if (now.getDate() <= 3) {
    const d = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    return { y: d.getFullYear(), m: d.getMonth(), full: true }
  }
  return { y: now.getFullYear(), m: now.getMonth(), full: false }
}
export function monthRange(now: Date): [number, number] {
  const t = target(now)
  const start = new Date(t.y, t.m, 1).getTime()
  if (t.full) return [start, new Date(t.y, t.m + 1, 1).getTime()]
  const end = new Date(now)
  end.setHours(24, 0, 0, 0)
  return [start, Math.max(end.getTime(), start + DAY)]
}
export function monthTitle(now: Date): string {
  const t = target(now)
  return `Your ${new Date(t.y, t.m, 1).toLocaleString('en-IN', { month: 'long' })} with Praani`
}
export const monthPillLabel = (now: Date) => (target(now).full ? 'Last month' : 'This month')
