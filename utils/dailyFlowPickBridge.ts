import type { DailyRoutineStep } from '../data/resetProtocols'

type Listener = (step: DailyRoutineStep, editIndex: number | null) => void

let listener: Listener | null = null

/** Composer registers to receive picks from Content Studio. */
export function subscribeDailyFlowPick(next: Listener): () => void {
  listener = next
  return () => {
    if (listener === next) {
      listener = null
    }
  }
}

export function publishDailyFlowPick(step: DailyRoutineStep, editIndex: number | null): void {
  listener?.(step, editIndex)
}
