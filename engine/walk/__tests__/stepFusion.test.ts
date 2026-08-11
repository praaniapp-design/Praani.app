import { createFusionState, fuseMotionSample, fusePedometerSteps } from '../stepFusion'
import { createStepDetector } from '../stepDetector'
import { confidenceLabel, resolveDistanceKm } from '../walkMetrics'
import { DEFAULT_STRIDE_M, strideMetersFromHeightCm } from '../../../services/walk/walkTypes'

describe('stepFusion', () => {
  it('prefers pedometer steps when source is pedometer', () => {
    const detector = createStepDetector(1_000_000, 'hand')
    let fusion = createFusionState('pedometer', detector)
    fusion = fusePedometerSteps(fusion, 42, 1_000_500)
    expect(fusion.lastTick?.steps).toBe(42)
    expect(fusion.lastTick?.source).toBe('pedometer')
    expect(fusion.lastTick?.confidence).toBeGreaterThanOrEqual(0.85)
  })

  it('uses motion detector when preferred source is motion', () => {
    let fusion = createFusionState('motion', createStepDetector(2_000_000, 'unknown'))
    fusion = fuseMotionSample(fusion, { magnitude: 0.1, timestampMs: 2_000_100 })
    expect(fusion.detector).not.toBeNull()
    expect(fusion.lastTick?.source).toBe('motion')
  })
})

describe('walkMetrics', () => {
  it('resolves stride from height when provided', () => {
    const stride = strideMetersFromHeightCm(170)
    expect(stride).toBeGreaterThan(0.6)
    expect(stride).toBeLessThan(0.8)
  })

  it('prefers GPS distance over stride estimate', () => {
    const km = resolveDistanceKm({ steps: 1000, gpsDistanceM: 500 })
    expect(km).toBe(0.5)
  })

  it('falls back to stride × steps', () => {
    const km = resolveDistanceKm({ steps: 1000, strideM: DEFAULT_STRIDE_M })
    expect(km).toBe(Math.round(((1000 * DEFAULT_STRIDE_M) / 1000) * 100) / 100)
  })

  it('maps confidence labels', () => {
    expect(confidenceLabel(0.9)).toBe('high')
    expect(confidenceLabel(0.5)).toBe('medium')
    expect(confidenceLabel(0.2)).toBe('low')
  })
})
