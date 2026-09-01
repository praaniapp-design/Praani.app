import type { CarryMode, SignalQuality, WalkMotionSample } from '../../services/walk/walkTypes'
import { createCarryModeClassifier, pushCarrySample } from './carryModeClassifier'
import type { CarryModeClassifierState } from './carryModeClassifier'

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
  /** Soft arm-swing confirm threshold (hand dual-threshold). */
  softPeakMagnitude: number
  /** Cadence band in steps per minute. */
  minCadenceSpm: number
  maxCadenceSpm: number
  calibrationMs: number
  /** Cap on adaptive threshold (avoid pocket-poisoning hand). */
  maxPeakThreshold: number
  /** After this fraction of calibration, provisional steps may count. */
  provisionalAfterRatio: number
}

export type DetectorProfileId = CarryMode

export const DETECTOR_PROFILES: Record<DetectorProfileId, StepDetectorConfig> = {
  pocket: {
    gravityAlpha: 0.88,
    smoothAlpha: 0.32,
    minStepIntervalMs: 280,
    maxStepIntervalMs: 1800,
    minPeakMagnitude: 1.0,
    softPeakMagnitude: 0.8,
    minCadenceSpm: 70,
    maxCadenceSpm: 160,
    calibrationMs: 12_000,
    maxPeakThreshold: 2.6,
    provisionalAfterRatio: 0.65,
  },
  hand: {
    gravityAlpha: 0.97,
    smoothAlpha: 0.62,
    minStepIntervalMs: 220,
    maxStepIntervalMs: 2000,
    minPeakMagnitude: 0.45,
    softPeakMagnitude: 0.32,
    minCadenceSpm: 60,
    maxCadenceSpm: 170,
    calibrationMs: 12_000,
    maxPeakThreshold: 1.15,
    provisionalAfterRatio: 0.5,
  },
  unknown: {
    gravityAlpha: 0.95,
    smoothAlpha: 0.5,
    minStepIntervalMs: 240,
    maxStepIntervalMs: 1900,
    minPeakMagnitude: 0.55,
    softPeakMagnitude: 0.4,
    minCadenceSpm: 60,
    maxCadenceSpm: 165,
    calibrationMs: 12_000,
    maxPeakThreshold: 1.8,
    provisionalAfterRatio: 0.55,
  },
}

/** @deprecated Prefer DETECTOR_PROFILES.unknown / createStepDetector profiles. */
export const DEFAULT_STEP_DETECTOR_CONFIG: StepDetectorConfig = DETECTOR_PROFILES.unknown

export type StepDetectorState = {
  gravity: number
  smooth: number
  prevSmooth: number
  /** One sample before prevSmooth — for local-max detection. */
  prev2Smooth: number
  lastStepAtMs: number | null
  /** Refractory clock advances even on cadence reject to avoid cascade fails. */
  lastPeakAtMs: number | null
  stepTimesMs: number[]
  steps: number
  startedAtMs: number
  calibrated: boolean
  peakThreshold: number
  primed: boolean
  config: StepDetectorConfig
  profileId: DetectorProfileId
  carry: CarryModeClassifierState
  /** Peaks observed during calibration for profile selection. */
  calPeaks: number[]
  /** Recent accepted or near-miss peak magnitudes for quality. */
  recentPeakMags: number[]
  rejectedCadence: number
  acceptedRecent: number
}

export function createStepDetector(
  startedAtMs: number,
  profileId: DetectorProfileId = 'unknown',
  config: StepDetectorConfig = DETECTOR_PROFILES[profileId]
): StepDetectorState {
  return {
    gravity: 0,
    smooth: 0,
    prevSmooth: 0,
    prev2Smooth: 0,
    lastStepAtMs: null,
    lastPeakAtMs: null,
    stepTimesMs: [],
    steps: 0,
    startedAtMs,
    calibrated: false,
    peakThreshold: config.minPeakMagnitude,
    primed: false,
    config,
    profileId,
    carry: createCarryModeClassifier(startedAtMs),
    calPeaks: [],
    recentPeakMags: [],
    rejectedCadence: 0,
    acceptedRecent: 0,
  }
}

function applyProfile(state: StepDetectorState, profileId: DetectorProfileId): StepDetectorState {
  if (state.profileId === profileId) {
    return state
  }
  const base = DETECTOR_PROFILES[profileId]
  // Preserve session-level timing so mid-session profile switches (and tests)
  // don't restart / extend calibration unexpectedly.
  const config: StepDetectorConfig = {
    ...base,
    calibrationMs: state.config.calibrationMs,
    provisionalAfterRatio: state.config.provisionalAfterRatio,
  }
  const peakThreshold = Math.min(
    config.maxPeakThreshold,
    Math.max(config.minPeakMagnitude, state.peakThreshold * (profileId === 'hand' ? 0.7 : 1))
  )
  return {
    ...state,
    profileId,
    config,
    peakThreshold,
  }
}

function isLocalMaximum(prev2: number, prev: number, curr: number): boolean {
  return prev >= prev2 && prev > curr && prev > 0
}

function tryAcceptStep(
  state: StepDetectorState,
  t: number,
  peakMag: number,
  provisional: boolean
): StepDetectorState {
  const { config } = state
  let lastPeakAtMs = state.lastPeakAtMs
  let lastStepAtMs = state.lastStepAtMs
  let steps = state.steps
  let stepTimesMs = state.stepTimesMs
  let rejectedCadence = state.rejectedCadence
  let acceptedRecent = state.acceptedRecent
  const recentPeakMags = [...state.recentPeakMags.slice(-15), peakMag]

  // Refractory uses lastPeakAtMs so cadence rejects still advance the clock.
  if (lastPeakAtMs != null && t - lastPeakAtMs < config.minStepIntervalMs) {
    return { ...state, recentPeakMags, lastPeakAtMs: lastPeakAtMs }
  }

  lastPeakAtMs = t

  if (lastStepAtMs != null) {
    const interval = t - lastStepAtMs
    if (interval <= config.maxStepIntervalMs) {
      const spm = 60_000 / interval
      if (spm < config.minCadenceSpm || spm > config.maxCadenceSpm) {
        return {
          ...state,
          lastPeakAtMs,
          recentPeakMags,
          rejectedCadence: rejectedCadence + 1,
        }
      }
    }
  }

  // provisional=true means "allowed during late calibration"; still counts.
  void provisional
  steps += 1
  lastStepAtMs = t
  stepTimesMs = [...stepTimesMs.slice(-40), t]
  acceptedRecent += 1

  return {
    ...state,
    steps,
    lastStepAtMs,
    lastPeakAtMs,
    stepTimesMs,
    recentPeakMags,
    rejectedCadence,
    acceptedRecent,
  }
}

/**
 * Feed one orientation-independent magnitude sample.
 * During early calibration, learns carry mode + threshold without pocket-poisoning.
 * Late calibration may count provisional steps; active uses local-max peaks.
 */
export function pushMotionSample(
  state: StepDetectorState,
  sample: WalkMotionSample
): StepDetectorState {
  let working = state
  const { config } = working

  let gravity = working.gravity
  let primed = working.primed
  if (!primed) {
    gravity = sample.magnitude
    primed = true
  } else {
    gravity = config.gravityAlpha * gravity + (1 - config.gravityAlpha) * sample.magnitude
  }

  const linear = Math.abs(sample.magnitude - gravity)
  const smooth = config.smoothAlpha * linear + (1 - config.smoothAlpha) * working.smooth
  const prevSmooth = working.smooth
  const prev2Smooth = working.prevSmooth

  const localMax = isLocalMaximum(prev2Smooth, prevSmooth, smooth)
  const peakMag = prevSmooth
  // Rising edge vs previous smooth (working.smooth), not prev2.
  const hardCross = prevSmooth < working.peakThreshold && smooth >= working.peakThreshold
  const softCross =
    working.profileId === 'hand' &&
    prevSmooth < config.softPeakMagnitude &&
    smooth >= config.softPeakMagnitude

  const isPeakCandidate = localMax || hardCross || softCross

  const carry = pushCarrySample(
    working.carry,
    sample,
    smooth,
    localMax && peakMag > config.softPeakMagnitude
  )

  // Softly migrate profile from classifier once we have signal.
  if (carry.mode !== 'unknown' && carry.confidence >= 0.5) {
    working = applyProfile({ ...working, carry }, carry.mode)
  } else {
    working = { ...working, carry }
  }

  const elapsed = sample.timestampMs - working.startedAtMs
  let calibrated = working.calibrated
  let peakThreshold = working.peakThreshold
  let calPeaks = working.calPeaks

  if (!calibrated) {
    if (localMax && peakMag > working.config.softPeakMagnitude) {
      calPeaks = [...calPeaks.slice(-20), peakMag]
    }
    // Adapt gently — never above profile maxPeakThreshold (hand stays hand-scale).
    if (smooth > working.config.minPeakMagnitude * 0.85) {
      const candidate = Math.max(
        working.config.minPeakMagnitude,
        Math.min(working.config.maxPeakThreshold, smooth * 0.42)
      )
      peakThreshold = Math.min(working.config.maxPeakThreshold, Math.max(peakThreshold, candidate))
    }

    const provisionalReady =
      elapsed >= working.config.calibrationMs * working.config.provisionalAfterRatio

    if (elapsed >= working.config.calibrationMs) {
      calibrated = true
      // Choose profile from calibration peak distribution.
      const peakMean =
        calPeaks.length > 0 ? calPeaks.reduce((a, b) => a + b, 0) / calPeaks.length : 0
      const chosen: DetectorProfileId =
        peakMean >= 1.25 ? 'pocket' : peakMean >= 0.4 || calPeaks.length > 0 ? 'hand' : 'unknown'
      working = applyProfile(working, chosen)
      peakThreshold = Math.max(
        working.config.minPeakMagnitude,
        Math.min(working.config.maxPeakThreshold, peakThreshold)
      )
    }

    let next: StepDetectorState = {
      ...working,
      gravity,
      primed,
      prev2Smooth,
      prevSmooth,
      smooth,
      calibrated,
      peakThreshold,
      calPeaks,
    }

    if (provisionalReady && (localMax || hardCross || softCross)) {
      const thresh = localMax
        ? Math.min(peakThreshold, working.config.minPeakMagnitude)
        : peakThreshold
      const softThresh = working.config.softPeakMagnitude
      const mag = localMax ? peakMag : smooth
      if (mag >= softThresh || mag >= thresh) {
        next = tryAcceptStep(next, sample.timestampMs, mag, true)
      }
    }

    return next
  }

  // Active: prefer local maxima above noise / threshold.
  let next: StepDetectorState = {
    ...working,
    gravity,
    primed,
    prev2Smooth,
    prevSmooth,
    smooth,
    calibrated,
    peakThreshold,
    calPeaks,
  }

  if (isPeakCandidate) {
    const mag = localMax ? peakMag : smooth
    const passHard = mag >= peakThreshold
    const passSoft =
      working.profileId !== 'pocket' && mag >= working.config.softPeakMagnitude && localMax
    if (passHard || passSoft) {
      next = tryAcceptStep(next, sample.timestampMs, mag, false)
    } else if (localMax) {
      next = {
        ...next,
        recentPeakMags: [...next.recentPeakMags.slice(-15), mag],
        lastPeakAtMs: sample.timestampMs,
      }
    }
  }

  return next
}

/** Instantaneous cadence from last few step intervals (spm). */
export function cadenceFromDetector(state: StepDetectorState): number {
  const times = state.stepTimesMs
  if (times.length < 2) {
    return 0
  }
  const recent = times.slice(-6)
  let sum = 0
  for (let i = 1; i < recent.length; i++) {
    sum += recent[i] - recent[i - 1]
  }
  const avg = sum / (recent.length - 1)
  if (avg <= 0) {
    return 0
  }
  return Math.round(60_000 / avg)
}

export function signalQualityFromDetector(
  state: StepDetectorState,
  nowMs = Date.now()
): SignalQuality {
  const recent = state.recentPeakMags.slice(-8)
  const peakMean = recent.length > 0 ? recent.reduce((a, b) => a + b, 0) / recent.length : 0
  const expected = state.config.minPeakMagnitude
  const snr = expected > 0 ? Math.min(1.5, peakMean / expected) / 1.5 : 0
  const rejectRatio =
    state.rejectedCadence + state.acceptedRecent > 0
      ? state.rejectedCadence / (state.rejectedCadence + state.acceptedRecent)
      : 0
  const idleMs = state.lastPeakAtMs != null ? nowMs - state.lastPeakAtMs : nowMs - state.startedAtMs
  const idlePenalty = idleMs > 3500 ? 0.35 : idleMs > 2000 ? 0.15 : 0

  let score = Math.max(0, Math.min(1, snr * 0.75 + (1 - rejectRatio) * 0.25 - idlePenalty))
  if (!state.calibrated) {
    score = Math.min(score, 0.55)
  }

  let level: SignalQuality['level'] = 'good'
  let message: string | null = null
  if (score < 0.35 || (state.profileId === 'hand' && peakMean < state.config.softPeakMagnitude)) {
    level = 'weak'
    message = 'Weak signal — try pocket or swing your arm naturally'
  } else if (score < 0.6) {
    level = 'fair'
    message =
      state.profileId === 'hand'
        ? 'Hand mode — walk naturally for better counts'
        : 'Fair signal — keep a steady pace'
  } else {
    level = 'good'
    message = null
  }

  return { level, score, message }
}

/** Session confidence 0–1 from carry certainty + signal quality. */
export function confidenceFromDetector(state: StepDetectorState, nowMs = Date.now()): number {
  const q = signalQualityFromDetector(state, nowMs)
  const carry = state.carry.confidence
  return Math.round(Math.max(0, Math.min(1, q.score * 0.65 + carry * 0.35)) * 100) / 100
}
