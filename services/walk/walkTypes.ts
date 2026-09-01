export type WalkPermissionStatus = 'unknown' | 'granted' | 'denied' | 'unsupported'

export type WalkSessionPhase = 'idle' | 'calibrating' | 'active' | 'paused' | 'ended'

/** Soft realtime carry classification for detector profiling. */
export type CarryMode = 'pocket' | 'hand' | 'unknown'

export type SignalQualityLevel = 'good' | 'fair' | 'weak'

export type SignalQuality = {
  level: SignalQualityLevel
  /** 0–1 confidence / SNR-style score. */
  score: number
  /** Non-blocking coaching copy for the HUD. */
  message: string | null
}

export type WalkLiveMetrics = {
  estimatedSteps: number
  elapsedMs: number
  avgCadenceSpm: number
  estimatedDistanceKm: number
  phase: WalkSessionPhase
  calibrating: boolean
  carryMode?: CarryMode
  signalQuality?: SignalQuality
  /** 0–1 session confidence for Progress honesty. */
  confidence?: number
}

export type WalkMotionSample = {
  /** Linear acceleration magnitude after gravity removal (m/s²), or raw |a|. */
  magnitude: number
  timestampMs: number
  /** Optional per-axis linear accel for carry-mode classification. */
  x?: number
  y?: number
  z?: number
}

/** Normalized step tick emitted by fusion / adapters. */
export type WalkTick = {
  steps: number
  cadenceSpm: number
  source: 'motion' | 'pedometer' | 'fused'
  timestampMs: number
  carryMode: CarryMode
  signalQuality: SignalQuality
  confidence: number
}

export type WalkSensorKind = 'motion' | 'pedometer'

export type WalkSensorCapabilities = {
  kind: WalkSensorKind
  /** True when the platform can keep counting with the app backgrounded. */
  background: boolean
  label: string
}

export type WalkLiveMetricsSnapshot = WalkLiveMetrics

/** Default adult stride for estimated distance only (meters). */
export const DEFAULT_STRIDE_M = 0.78

/** Rough stride from height in cm when known (≈ 0.415 × height in meters). */
export function strideMetersFromHeightCm(heightCm: number | null | undefined): number {
  if (heightCm == null || heightCm < 120 || heightCm > 230) {
    return DEFAULT_STRIDE_M
  }
  return Math.round(heightCm * 0.415) / 100
}

export const WALK_CALIBRATION_MS = 12_000
export const WALK_MIN_SESSION_MS = 60_000
export const WALK_COURSE_ID = 'active-walk'
