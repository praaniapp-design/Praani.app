export type WalkPermissionStatus = 'unknown' | 'granted' | 'denied' | 'unsupported'

export type WalkSessionPhase = 'idle' | 'calibrating' | 'active' | 'paused' | 'ended'

export type WalkLiveMetrics = {
  estimatedSteps: number
  elapsedMs: number
  avgCadenceSpm: number
  estimatedDistanceKm: number
  phase: WalkSessionPhase
  calibrating: boolean
}

export type WalkMotionSample = {
  /** Linear acceleration magnitude after gravity removal (m/s²). */
  magnitude: number
  timestampMs: number
}

/** Default adult stride for estimated distance only. */
export const DEFAULT_STRIDE_M = 0.78

export const WALK_CALIBRATION_MS = 12_000
export const WALK_MIN_SESSION_MS = 60_000
export const WALK_COURSE_ID = 'active-walk'
