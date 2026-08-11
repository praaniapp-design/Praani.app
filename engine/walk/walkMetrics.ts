import { DEFAULT_STRIDE_M } from '../../services/walk/walkTypes'

export function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function estimatedDistanceKm(steps: number, strideM = DEFAULT_STRIDE_M): number {
  if (steps <= 0) return 0
  return Math.round(((steps * strideM) / 1000) * 100) / 100
}

export function durationMinutesFromMs(ms: number): number {
  return Math.max(1, Math.round(ms / 60_000))
}
