import { DEFAULT_STRIDE_M, strideMetersFromHeightCm } from '../../services/walk/walkTypes'

export function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function estimatedDistanceKm(steps: number, strideM: number = DEFAULT_STRIDE_M): number {
  if (steps <= 0) {
    return 0
  }
  return Math.round(((steps * strideM) / 1000) * 100) / 100
}

/** Prefer GPS meters when available; else stride × steps. */
export function resolveDistanceKm(opts: {
  steps: number
  strideM?: number
  heightCm?: number | null
  gpsDistanceM?: number | null
}): number {
  if (opts.gpsDistanceM != null && opts.gpsDistanceM > 0) {
    return Math.round((opts.gpsDistanceM / 1000) * 100) / 100
  }
  const stride =
    opts.strideM ??
    (opts.heightCm != null ? strideMetersFromHeightCm(opts.heightCm) : DEFAULT_STRIDE_M)
  return estimatedDistanceKm(opts.steps, stride)
}

export function durationMinutesFromMs(ms: number): number {
  return Math.max(1, Math.round(ms / 60_000))
}

export function confidenceLabel(confidence: number): 'high' | 'medium' | 'low' {
  if (confidence >= 0.75) {
    return 'high'
  }
  if (confidence >= 0.45) {
    return 'medium'
  }
  return 'low'
}
