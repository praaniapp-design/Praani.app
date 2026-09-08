/**
 * Wave 0 P1 regression: pausing a breathing session reset the step index and
 * the breath count, so resuming restarted the breath from "inhale" and lost
 * the session's progress.
 */
import fs from 'fs'
import path from 'path'
import { advanceStep, resumeStepIndex } from '../breathProgress'

const BOX_BREATHING_STEPS = 4 // inhale, hold, exhale, hold

describe('resumeStepIndex', () => {
  it('resumes mid-breath instead of restarting the cycle', () => {
    expect(resumeStepIndex(2, BOX_BREATHING_STEPS)).toBe(2)
    expect(resumeStepIndex(3, BOX_BREATHING_STEPS)).toBe(3)
  })

  it('starts at the beginning of a fresh breath', () => {
    expect(resumeStepIndex(0, BOX_BREATHING_STEPS)).toBe(0)
  })

  it('falls back to the start when the stored step no longer exists', () => {
    // Technique swapped to one with fewer phases while paused.
    expect(resumeStepIndex(3, 2)).toBe(0)
    expect(resumeStepIndex(-1, BOX_BREATHING_STEPS)).toBe(0)
    expect(resumeStepIndex(1.5, BOX_BREATHING_STEPS)).toBe(0)
    expect(resumeStepIndex(0, 0)).toBe(0)
  })
})

describe('advanceStep', () => {
  it('moves to the next phase without counting a breath', () => {
    expect(advanceStep({ stepIndex: 0, completedBreaths: 2 }, BOX_BREATHING_STEPS)).toEqual({
      stepIndex: 1,
      completedBreaths: 2,
    })
  })

  it('counts exactly one breath per completed cycle', () => {
    let progress = { stepIndex: 0, completedBreaths: 0 }
    for (let i = 0; i < BOX_BREATHING_STEPS; i += 1) {
      progress = advanceStep(progress, BOX_BREATHING_STEPS)
    }
    expect(progress).toEqual({ stepIndex: 0, completedBreaths: 1 })

    for (let i = 0; i < BOX_BREATHING_STEPS; i += 1) {
      progress = advanceStep(progress, BOX_BREATHING_STEPS)
    }
    expect(progress).toEqual({ stepIndex: 0, completedBreaths: 2 })
  })

  it('is a no-op when a technique has no steps', () => {
    const progress = { stepIndex: 0, completedBreaths: 1 }
    expect(advanceStep(progress, 0)).toEqual(progress)
  })
})

/**
 * Structural guard: a React dependency array has no runtime seam, and the
 * original bug was `isPaused` sitting in the deps of the effect that zeroes
 * breath progress. Mounting the session to prove this needs Skia and audio,
 * so assert the dependency list directly.
 */
describe('breath progress reset effect', () => {
  it('does not reset on pause/resume', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'BreathingExercise.tsx'), 'utf8')
    const marker = 'setCompletedBreaths(0)'
    const start = source.indexOf(marker)
    expect(start).toBeGreaterThan(-1)

    const deps = source.slice(start, source.indexOf(')', source.indexOf('}, [', start)))
    expect(deps).toContain('technique.id')
    expect(deps).toContain('isSessionActive')
    expect(deps).not.toContain('isPaused')
  })
})
