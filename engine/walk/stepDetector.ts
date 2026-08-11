import type { WalkMotionSample } from '../../services/walk/walkTypes'

export type StepDetectorConfig = {
  /** High-pass alpha for gravity removal on raw accel magnitude proxy. */
  gravityAlpha: number
  /** EMA smooth on linear magnitude. */
  smoothAlpha: number
  /** Minimum ms between accepted steps. */
  minStepIntervalMs: number
  /** Maximum ms between steps before cadence resets (isolated peak rejection). */
  maxStepIntervalMs: number
  /** Peak must exceed this after calibration (m/s²). */
  minPeakMagnitude: number
  /** Cadence band in steps per minute. */
  minCadenceSpm: number
  maxCadenceSpm: number
  calibrationMs: number
}

export const DEFAULT_STEP_DETECTOR_CONFIG: StepDetectorConfig = {
  gravityAlpha: 0.8,
  smoothAlpha: 0.25,
  minStepIntervalMs: 280,
  maxStepIntervalMs: 1800,
  minPeakMagnitude: 1.15,
  minCadenceSpm: 70,
  maxCadenceSpm: 160,
  calibrationMs: 12_000,
}

export type StepDetectorState = {
  gravity: number
  smooth: number
  prevSmooth: number
  lastStepAtMs: number | null
  stepTimesMs: number[]
  steps: number
  startedAtMs: number
  calibrated: boolean
  peakThreshold: number
  primed: boolean
  config: StepDetectorConfig
}

export function createStepDetector(
  startedAtMs: number,
  config: StepDetectorConfig = DEFAULT_STEP_DETECTOR_CONFIG
): StepDetectorState {
  return {
    gravity: 0,
    smooth: 0,
    prevSmooth: 0,
    lastStepAtMs: null,
    stepTimesMs: [],
    steps: 0,
    startedAtMs,
    calibrated: false,
    peakThreshold: config.minPeakMagnitude,
    primed: false,
    config,
  }
}

/**
 * Feed one orientation-independent magnitude sample (prefer linear accel magnitude;
 * including-gravity magnitude also works once gravity is filtered).
 * During calibration, adapts threshold; does not count steps.
 */
export function pushMotionSample(
  state: StepDetectorState,
  sample: WalkMotionSample
): StepDetectorState {
  const { config } = state

  let gravity = state.gravity
  let primed = state.primed
  if (!primed) {
    gravity = sample.magnitude
    primed = true
  } else {
    gravity = config.gravityAlpha * gravity + (1 - config.gravityAlpha) * sample.magnitude
  }

  const linear = Math.abs(sample.magnitude - gravity)
  const smooth = config.smoothAlpha * linear + (1 - config.smoothAlpha) * state.smooth

  const elapsed = sample.timestampMs - state.startedAtMs
  let calibrated = state.calibrated
  let peakThreshold = state.peakThreshold
  let steps = state.steps
  let lastStepAtMs = state.lastStepAtMs
  let stepTimesMs = state.stepTimesMs

  if (!calibrated) {
    // Adapt gently once gravity is primed — keep threshold in a useful band.
    if (smooth > config.minPeakMagnitude) {
      const candidate = Math.max(config.minPeakMagnitude, smooth * 0.45)
      peakThreshold = Math.min(3.2, Math.max(peakThreshold, candidate))
    }
    if (elapsed >= config.calibrationMs) {
      calibrated = true
      peakThreshold = Math.max(config.minPeakMagnitude, Math.min(peakThreshold, 2.8))
    }
    return {
      ...state,
      gravity,
      primed,
      prevSmooth: state.smooth,
      smooth,
      calibrated,
      peakThreshold,
    }
  }

  // Rising-edge peak: smooth crosses above adaptive threshold.
  const crossedUp = state.prevSmooth < peakThreshold && smooth >= peakThreshold

  if (crossedUp) {
    const t = sample.timestampMs
    if (lastStepAtMs == null || t - lastStepAtMs >= config.minStepIntervalMs) {
      if (lastStepAtMs != null) {
        const interval = t - lastStepAtMs
        if (interval <= config.maxStepIntervalMs) {
          const spm = 60_000 / interval
          if (spm < config.minCadenceSpm || spm > config.maxCadenceSpm) {
            return {
              ...state,
              gravity,
              primed,
              prevSmooth: state.smooth,
              smooth,
              calibrated,
              peakThreshold,
            }
          }
        }
      }
      steps += 1
      lastStepAtMs = t
      stepTimesMs = [...stepTimesMs.slice(-40), t]
    }
  }

  return {
    ...state,
    gravity,
    primed,
    prevSmooth: state.smooth,
    smooth,
    steps,
    lastStepAtMs,
    stepTimesMs,
    calibrated,
    peakThreshold,
  }
}

/** Instantaneous cadence from last few step intervals (spm). */
export function cadenceFromDetector(state: StepDetectorState): number {
  const times = state.stepTimesMs
  if (times.length < 2) return 0
  const recent = times.slice(-6)
  let sum = 0
  for (let i = 1; i < recent.length; i++) {
    sum += recent[i] - recent[i - 1]
  }
  const avg = sum / (recent.length - 1)
  if (avg <= 0) return 0
  return Math.round(60_000 / avg)
}
