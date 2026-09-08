/** India practice calendar — one day key for streaks, habits, check-ins, rollups. */
export const PRACTICE_TIME_ZONE = 'Asia/Kolkata'

/**
 * Calendar day in Asia/Kolkata as `yyyy-mm-dd`.
 * Pass a Date, epoch ms, or ISO timestamp; does not mutate stored UTC timestamps.
 */
export function practiceDayKey(input: Date | string | number = new Date()): string {
  const date = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: PRACTICE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}
