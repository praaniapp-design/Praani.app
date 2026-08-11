import {
  cadenceFromDetector,
  createStepDetector,
  DEFAULT_STEP_DETECTOR_CONFIG,
  pushMotionSample,
} from '../engine/walk/stepDetector'

/**
 * Feed linear-magnitude style samples (gravity already ~0).
 * Mimics DeviceMotion acceleration (without gravity) impulses.
 */
function feedWalkingPeaks(
  startMs: number,
  stepCount: number,
  intervalMs = 500
): ReturnType<typeof createStepDetector> {
  let state = createStepDetector(startMs, {
    ...DEFAULT_STEP_DETECTOR_CONFIG,
    calibrationMs: 800,
    minPeakMagnitude: 0.9,
    smoothAlpha: 0.55,
    gravityAlpha: 0.98,
  })

  // Prime + calibrate at rest (near-zero linear accel)
  for (let t = 0; t <= 900; t += 40) {
    state = pushMotionSample(state, { magnitude: 0.05, timestampMs: startMs + t })
  }

  let time = startMs + 1000
  for (let i = 0; i < stepCount; i++) {
    state = pushMotionSample(state, { magnitude: 0.05, timestampMs: time })
    state = pushMotionSample(state, { magnitude: 0.08, timestampMs: time + 40 })
    state = pushMotionSample(state, { magnitude: 2.8, timestampMs: time + 80 })
    state = pushMotionSample(state, { magnitude: 1.2, timestampMs: time + 120 })
    state = pushMotionSample(state, { magnitude: 0.1, timestampMs: time + 160 })
    time += intervalMs
  }
  return state
}

describe('stepDetector', () => {
  it('does not count steps during calibration', () => {
    const start = 1_000_000
    let state = createStepDetector(start, {
      ...DEFAULT_STEP_DETECTOR_CONFIG,
      calibrationMs: 2000,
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

  it('rejects peaks that are too close together', () => {
    const start = 3_000_000
    let state = createStepDetector(start, {
      ...DEFAULT_STEP_DETECTOR_CONFIG,
      calibrationMs: 500,
      minStepIntervalMs: 400,
      minPeakMagnitude: 0.9,
      smoothAlpha: 0.55,
      gravityAlpha: 0.98,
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

  it('reports cadence from recent step intervals', () => {
    const state = feedWalkingPeaks(4_000_000, 8, 500)
    const cad = cadenceFromDetector(state)
    expect(cad).toBeGreaterThanOrEqual(100)
    expect(cad).toBeLessThanOrEqual(140)
  })
})
