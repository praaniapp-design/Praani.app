/**
 * Breath-loop bookkeeping, kept pure so pause/resume behaviour is testable
 * without mounting the animated session.
 *
 * Wave 0 bug: pausing re-ran the animation effect, which restarted the loop
 * at step 0 and zeroed the breath count. Resuming must continue from where
 * the breath was interrupted.
 */

export type BreathProgress = {
  stepIndex: number
  completedBreaths: number
}

/**
 * Step the loop should (re)start from. Resuming continues mid-breath; only an
 * out-of-range index (technique changed under us) falls back to the start.
 */
export function resumeStepIndex(storedIndex: number, stepCount: number): number {
  if (stepCount <= 0) {
    return 0
  }
  if (!Number.isInteger(storedIndex) || storedIndex < 0 || storedIndex >= stepCount) {
    return 0
  }
  return storedIndex
}

/** Advance after a step's animation finished; wrapping counts one breath. */
export function advanceStep(progress: BreathProgress, stepCount: number): BreathProgress {
  if (stepCount <= 0) {
    return progress
  }
  const next = progress.stepIndex + 1
  if (next >= stepCount) {
    return { stepIndex: 0, completedBreaths: progress.completedBreaths + 1 }
  }
  return { stepIndex: next, completedBreaths: progress.completedBreaths }
}
