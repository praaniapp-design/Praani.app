import type { CarryMode, WalkMotionSample } from '../../services/walk/walkTypes'

export type CarryModeClassifierState = {
  /** Rolling window of recent linear magnitudes. */
  mags: number[]
  /** Rolling peak candidates seen during calibration / live. */
  recentPeaks: number[]
  mode: CarryMode
  confidence: number
  lastUpdateMs: number
}

const WINDOW = 40
const PEAK_WINDOW = 12

export function createCarryModeClassifier(nowMs = Date.now()): CarryModeClassifierState {
  return {
    mags: [],
    recentPeaks: [],
    mode: 'unknown',
    confidence: 0.35,
    lastUpdateMs: nowMs,
  }
}

/**
 * Update carry-mode from magnitude energy.
 * Strong, regular high peaks → pocket; weaker / noisier → hand.
 */
export function pushCarrySample(
  state: CarryModeClassifierState,
  sample: WalkMotionSample,
  smoothLinear: number,
  isLocalPeak: boolean
): CarryModeClassifierState {
  const mags = [...state.mags.slice(-(WINDOW - 1)), smoothLinear]
  let recentPeaks = state.recentPeaks
  if (isLocalPeak && smoothLinear > 0.35) {
    recentPeaks = [...state.recentPeaks.slice(-(PEAK_WINDOW - 1)), smoothLinear]
  }

  const mean = mags.reduce((a, b) => a + b, 0) / Math.max(1, mags.length)
  const variance = mags.reduce((a, b) => a + (b - mean) * (b - mean), 0) / Math.max(1, mags.length)
  const peakMean =
    recentPeaks.length > 0 ? recentPeaks.reduce((a, b) => a + b, 0) / recentPeaks.length : 0

  let mode: CarryMode = state.mode
  let confidence = state.confidence

  // Need a little history before locking a label.
  if (mags.length >= 12) {
    if (peakMean >= 1.35 || (mean > 0.55 && variance > 0.35)) {
      mode = 'pocket'
      confidence = Math.min(0.95, 0.55 + peakMean * 0.12)
    } else if (peakMean > 0 || mean > 0.12) {
      mode = 'hand'
      confidence = Math.min(0.9, 0.45 + (1 - Math.min(peakMean, 1.2) / 1.2) * 0.35)
    } else {
      mode = 'unknown'
      confidence = 0.4
    }
  }

  return {
    mags,
    recentPeaks,
    mode,
    confidence,
    lastUpdateMs: sample.timestampMs,
  }
}
