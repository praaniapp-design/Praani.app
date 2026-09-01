import type {
  CarryMode,
  SignalQuality,
  WalkSensorKind,
  WalkTick,
} from '../../services/walk/walkTypes'
import {
  cadenceFromDetector,
  confidenceFromDetector,
  pushMotionSample,
  signalQualityFromDetector,
} from './stepDetector'
import type { StepDetectorState } from './stepDetector'

export type FusionState = {
  detector: StepDetectorState | null
  pedometerSteps: number | null
  preferredSource: WalkSensorKind
  lastTick: WalkTick | null
}

export function createFusionState(
  preferredSource: WalkSensorKind,
  detector: StepDetectorState | null
): FusionState {
  return {
    detector,
    pedometerSteps: preferredSource === 'pedometer' ? 0 : null,
    preferredSource,
    lastTick: null,
  }
}

/** Prefer OS pedometer steps when available; else motion detector. */
export function fusePedometerSteps(state: FusionState, steps: number, nowMs: number): FusionState {
  const carryMode: CarryMode = state.detector?.carry.mode ?? 'unknown'
  const signalQuality: SignalQuality = state.detector
    ? signalQualityFromDetector(state.detector, nowMs)
    : { level: 'good', score: 0.85, message: null }
  const confidence =
    state.preferredSource === 'pedometer'
      ? Math.max(0.85, signalQuality.score)
      : state.detector
      ? confidenceFromDetector(state.detector, nowMs)
      : 0.7

  const cadence =
    state.detector != null
      ? cadenceFromDetector(state.detector)
      : estimateCadenceFromTicks(state, steps, nowMs)

  const tick: WalkTick = {
    steps,
    cadenceSpm: cadence,
    source: state.preferredSource === 'pedometer' ? 'pedometer' : 'fused',
    timestampMs: nowMs,
    carryMode,
    signalQuality:
      state.preferredSource === 'pedometer'
        ? { level: 'good', score: confidence, message: null }
        : signalQuality,
    confidence,
  }

  return {
    ...state,
    pedometerSteps: steps,
    lastTick: tick,
  }
}

export function fuseMotionSample(
  state: FusionState,
  sample: { magnitude: number; timestampMs: number; x?: number; y?: number; z?: number }
): FusionState {
  if (!state.detector) {
    return state
  }
  const detector = pushMotionSample(state.detector, sample)
  const nowMs = sample.timestampMs

  // When pedometer is primary, still run motion for quality / carry mode.
  if (state.preferredSource === 'pedometer' && state.pedometerSteps != null) {
    const quality = signalQualityFromDetector(detector, nowMs)
    return {
      ...state,
      detector,
      lastTick: {
        steps: state.pedometerSteps,
        cadenceSpm: cadenceFromDetector(detector) || (state.lastTick?.cadenceSpm ?? 0),
        source: 'fused',
        timestampMs: nowMs,
        carryMode: detector.carry.mode,
        signalQuality: { ...quality, level: 'good', score: Math.max(0.85, quality.score) },
        confidence: Math.max(0.85, confidenceFromDetector(detector, nowMs)),
      },
    }
  }

  const quality = signalQualityFromDetector(detector, nowMs)
  const tick: WalkTick = {
    steps: detector.steps,
    cadenceSpm: cadenceFromDetector(detector),
    source: 'motion',
    timestampMs: nowMs,
    carryMode: detector.carry.mode,
    signalQuality: quality,
    confidence: confidenceFromDetector(detector, nowMs),
  }

  return { ...state, detector, lastTick: tick }
}

function estimateCadenceFromTicks(state: FusionState, steps: number, nowMs: number): number {
  const prev = state.lastTick
  if (!prev || steps <= prev.steps || nowMs <= prev.timestampMs) {
    return prev?.cadenceSpm ?? 0
  }
  const dSteps = steps - prev.steps
  const dMs = nowMs - prev.timestampMs
  if (dSteps <= 0 || dMs <= 0) {
    return prev.cadenceSpm
  }
  return Math.round((dSteps / dMs) * 60_000)
}
