/**
 * What a yoga step is allowed to sound like.
 * A missing file is silence: no voice and no pose-change chime. The clock and the on-screen line still run.
 */
export type StepSound = {
  playEnter: boolean
  playHold: boolean
  /** One chime at the pose change, only when that step's voice file exists. */
  playChime: boolean
}

export function stepSound(
  step: { enter: string; hold?: string },
  has: (id: string) => boolean
): StepSound {
  const playEnter = !!step.enter && has(step.enter)
  const playHold = !!step.hold && has(step.hold)
  return { playEnter, playHold, playChime: playEnter }
}

export function clipIsPlayable(id: string | undefined, has: (id: string) => boolean): boolean {
  return !!id && has(id)
}
