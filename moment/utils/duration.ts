/** m:ss from seconds — rounds first so 59.8s → "1:00", never "0:60". */
export function fmtDuration(sec: number): string {
  const r = Math.max(0, Math.round(sec))
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`
}
