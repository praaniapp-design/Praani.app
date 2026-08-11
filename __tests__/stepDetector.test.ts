import {
  cadenceFromDetector,
  confidenceFromDetector,
  createStepDetector,
  DETECTOR_PROFILES,
  pushMotionSample,
  signalQualityFromDetector,
} from '../engine/walk/stepDetector'

/**
 * Feed linear-magnitude style samples (gravity already ~0).
 * Mimics DeviceMotion acceleration (without gravity) impulses.
 */
function feedWalkingPeaks(
  startMs: number,
  stepCount: number,
  intervalMs = 500,
  peakMag = 2.8
): ReturnType<typeof createStepDetector> {
  let state = createStepDetector(startMs, 'unknown', {
    ...DETECTOR_PROFILES.unknown,
    calibrationMs: 800,
    minPeakMagnitude: 0.9,
    softPeakMagnitude: 0.55,
    smoothAlpha: 0.55,
    gravityAlpha: 0.98,
    maxPeakThreshold: 2.8,
    provisionalAfterRatio: 1, // no provisional during short test calib
  })

  // Prime + calibrate at rest (near-zero linear accel)
  for (let t = 0; t <= 900; t += 40) {
    state = pushMotionSample(state, { magnitude: 0.05, timestampMs: startMs + t })
  }

  let time = startMs + 1000
  for (let i = 0; i < stepCount; i++) {
    state = pushMotionSample(state, { magnitude: 0.05, timestampMs: time })
    state = pushMotionSample(state, { magnitude: 0.08, timestampMs: time + 40 })
    state = pushMotionSample(state, { magnitude: peakMag, timestampMs: time + 80 })
    state = pushMotionSample(state, { magnitude: peakMag * 0.45, timestampMs: time + 120 })
    state = pushMotionSample(state, { magnitude: 0.1, timestampMs: time + 160 })
    time += intervalMs
  }
  return state
}

/** Weaker irregular arm-swing peaks (hand-held while watching timer). */
function feedHandHeldPeaks(
  startMs: number,
  stepCount: number,
  intervalMs = 520
): ReturnType<typeof createStepDetector> {
  let state = createStepDetector(startMs, 'hand', {
    ...DETECTOR_PROFILES.hand,
    calibrationMs: 800,
    provisionalAfterRatio: 1,
    gravityAlpha: 0.98,
  })

  for (let t = 0; t <= 900; t += 40) {
    state = pushMotionSample(state, { magnitude: 0.04, timestampMs: startMs + t })
  }

  let time = startMs + 1000
  for (let i = 0; i < stepCount; i++) {
    // Multi-sample rise so EMA (α≈0.5) can crest above hand soft/hard thresholds
    const peak = 1.35 + (i % 3) * 0.1
    state = pushMotionSample(state, { magnitude: 0.05, timestampMs: time })
    state = pushMotionSample(state, { magnitude: 0.2, timestampMs: time + 30 })
    state = pushMotionSample(state, { magnitude: 0.55, timestampMs: time + 60 })
    state = pushMotionSample(state, { magnitude: peak, timestampMs: time + 90 })
    state = pushMotionSample(state, { magnitude: peak * 0.7, timestampMs: time + 120 })
    state = pushMotionSample(state, { magnitude: 0.25, timestampMs: time + 150 })
    state = pushMotionSample(state, { magnitude: 0.08, timestampMs: time + 180 })
    time += intervalMs
  }
  return state
}

describe('stepDetector', () => {
  it('does not count steps during early calibration', () => {
    const start = 1_000_000
    let state = createStepDetector(start, 'unknown', {
      ...DETECTOR_PROFILES.unknown,
      calibrationMs: 2000,
      provisionalAfterRatio: 1,
    })
    for (let t = 0; t < 1500; t += 50) {
      state = pushMotionSample(state, {
        magnitude: t % 200 === 0 ? 2.5 : 0.05,
        timestampMs: start + t,
      })
    }
    expect(state.calibrated).toBe(false)
    expect(state.steps).toBe(0)
  })

  it('counts walking peaks after calibration with cadence gating', () => {
    const state = feedWalkingPeaks(2_000_000, 10, 500)
    expect(state.calibrated).toBe(true)
    expect(state.steps).toBeGreaterThanOrEqual(8)
    expect(state.steps).toBeLessThanOrEqual(12)
  })

  it('counts weaker hand-held peaks with the hand profile', () => {
    const state = feedHandHeldPeaks(5_000_000, 15, 520)
    expect(state.calibrated).toBe(true)
    expect(state.profileId).toBe('hand')
    // Target: ~15 real steps → within ±20% (12–18), not 1–2
    expect(state.steps).toBeGreaterThanOrEqual(12)
    expect(state.steps).toBeLessThanOrEqual(18)
  })

  it('does not lock hand sessions to pocket-scale thresholds after strong calib motion', () => {
    const start = 6_000_000
    let state = createStepDetector(start, 'unknown', {
      ...DETECTOR_PROFILES.unknown,
      calibrationMs: 1000,
      provisionalAfterRatio: 1,
      gravityAlpha: 0.98,
      smoothAlpha: 0.5,
    })
    // Strong motion during calibration (would have poisoned old detector)
    for (let t = 0; t <= 1100; t += 40) {
      const mag = t % 200 < 80 ? 2.6 : 0.05
      state = pushMotionSample(state, { magnitude: mag, timestampMs: start + t })
    }
    expect(state.calibrated).toBe(true)
    // If classified pocket from strong peaks, threshold may be higher — but hand profile
    // maxPeakThreshold must never be exceeded when mode is hand.
    if (state.profileId === 'hand') {
      expect(state.peakThreshold).toBeLessThanOrEqual(DETECTOR_PROFILES.hand.maxPeakThreshold)
    }
    expect(state.peakThreshold).toBeLessThanOrEqual(state.config.maxPeakThreshold)
  })

  it('rejects peaks that are too close together', () => {
    const start = 3_000_000
    let state = createStepDetector(start, 'unknown', {
      ...DETECTOR_PROFILES.unknown,
      calibrationMs: 500,
      minStepIntervalMs: 400,
      minPeakMagnitude: 0.9,
      softPeakMagnitude: 0.55,
      smoothAlpha: 0.55,
      gravityAlpha: 0.98,
      provisionalAfterRatio: 1,
    })
    for (let t = 0; t <= 600; t += 40) {
      state = pushMotionSample(state, { magnitude: 0.05, timestampMs: start + t })
    }
    const base = start + 700
    for (const offset of [0, 100]) {
      const t = base + offset
      state = pushMotionSample(state, { magnitude: 0.05, timestampMs: t })
      state = pushMotionSample(state, { magnitude: 2.8, timestampMs: t + 40 })
      state = pushMotionSample(state, { magnitude: 0.1, timestampMs: t + 80 })
    }
    expect(state.steps).toBeLessThanOrEqual(1)
  })

  it('advances refractory on cadence reject so following steps can still count', () => {
    const start = 7_000_000
    let state = createStepDetector(start, 'hand', {
      ...DETECTOR_PROFILES.hand,
      calibrationMs: 500,
      provisionalAfterRatio: 1,
      gravityAlpha: 0.98,
      smoothAlpha: 0.55,
      minCadenceSpm: 90,
      maxCadenceSpm: 120,
    })
    for (let t = 0; t <= 600; t += 40) {
      state = pushMotionSample(state, { magnitude: 0.05, timestampMs: start + t })
    }
    const pulse = (t: number, mag: number) => {
      state = pushMotionSample(state, { magnitude: 0.05, timestampMs: t })
      state = pushMotionSample(state, { magnitude: 0.35, timestampMs: t + 30 })
      state = pushMotionSample(state, { magnitude: mag, timestampMs: t + 60 })
      state = pushMotionSample(state, { magnitude: mag * 0.6, timestampMs: t + 90 })
      state = pushMotionSample(state, { magnitude: 0.1, timestampMs: t + 120 })
    }
    pulse(start + 700, 1.1) // first step
    pulse(start + 700 + 250, 1.1) // too fast → cadence reject, but refractory advances
    pulse(start + 700 + 250 + 550, 1.1) // valid follow-up
    expect(state.steps).toBeGreaterThanOrEqual(2)
  })

  it('reports cadence from recent step intervals', () => {
    const state = feedWalkingPeaks(4_000_000, 8, 500)
    const cad = cadenceFromDetector(state)
    expect(cad).toBeGreaterThanOrEqual(100)
    expect(cad).toBeLessThanOrEqual(140)
  })

  it('exposes signal quality and confidence helpers', () => {
    const state = feedHandHeldPeaks(8_000_000, 12, 520)
    const q = signalQualityFromDetector(state, state.startedAtMs + 20_000)
    const conf = confidenceFromDetector(state, state.startedAtMs + 20_000)
    expect(q.score).toBeGreaterThan(0)
    expect(conf).toBeGreaterThan(0)
    expect(['good', 'fair', 'weak']).toContain(q.level)
  })
})
