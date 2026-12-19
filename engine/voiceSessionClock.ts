/**
 * Timer for voice-guided sessions. Pure and deterministic: time comes from an injectable clock and `tick()`,
 * so the cue schedule is unit-testable. Voice cues, chimes and haptics are driven from its events, never from
 * their own timers, so pause / resume / skip can never drift the audio away from the pose.
 *
 * Events per step (each at most once per visit to the step):
 *   onStep(i, reason)       step start (chime + enter cue)
 *   onHold(i)               holdAtSec reached (hold cue)
 *   onSideSwitch(i)         sideSwitchAtSec reached on a two-sided step (chime + haptic)
 *   onComplete()            last step finished
 */
export type ClockStep = { sec: number; holdAtSec?: number; sideSwitchAtSec?: number }
export type StepReason = 'start' | 'advance' | 'skip' | 'back' | 'restart'
export type ClockHandlers = {
  onStep?: (index: number, reason: StepReason) => void
  onHold?: (index: number) => void
  onSideSwitch?: (index: number) => void
  onComplete?: () => void
}
export type ClockSnapshot = {
  status: 'idle' | 'running' | 'paused' | 'complete'
  index: number
  stepElapsedMs: number
  stepRemainingSec: number
  stepProgress: number
  totalElapsedMs: number
  totalProgress: number
  totalSec: number
}

export class VoiceSessionClock {
  private steps: ClockStep[]
  private h: ClockHandlers
  private now: () => number
  private status: ClockSnapshot['status'] = 'idle'
  private index = 0
  private stepElapsed = 0
  private lastTick = 0
  private holdFired = false
  private sideFired = false
  private timer: ReturnType<typeof setInterval> | null = null
  private listeners = new Set<() => void>()
  private snap: ClockSnapshot

  constructor(
    steps: ClockStep[],
    handlers: ClockHandlers = {},
    now: () => number = () => Date.now()
  ) {
    this.steps = steps
    this.h = handlers
    this.now = now
    this.snap = this.compute()
  }

  setHandlers(h: ClockHandlers) {
    this.h = h
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }
  getSnapshot = () => this.snap

  private compute(): ClockSnapshot {
    const total = this.steps.reduce((a, s) => a + s.sec, 0)
    const before = this.steps.slice(0, this.index).reduce((a, s) => a + s.sec, 0) * 1000
    const step = this.steps[Math.min(this.index, this.steps.length - 1)]
    const stepMs = (step?.sec ?? 0) * 1000
    const done = this.status === 'complete'
    const elapsed = done ? stepMs : Math.min(this.stepElapsed, stepMs)
    const totalElapsed = done ? total * 1000 : before + elapsed
    return {
      status: this.status,
      index: this.index,
      stepElapsedMs: elapsed,
      stepRemainingSec: Math.max(0, Math.ceil((stepMs - elapsed) / 1000)),
      stepProgress: stepMs ? elapsed / stepMs : 1,
      totalElapsedMs: totalElapsed,
      totalProgress: total ? totalElapsed / (total * 1000) : 1,
      totalSec: total,
    }
  }

  private emit() {
    this.snap = this.compute()
    this.listeners.forEach((l) => l())
  }

  private enterStep(i: number, reason: StepReason) {
    this.index = i
    this.stepElapsed = 0
    this.holdFired = false
    this.sideFired = false
    this.h.onStep?.(i, reason)
  }

  start() {
    if (this.status !== 'idle' && this.status !== 'complete') {
      return
    }
    this.status = 'running'
    this.lastTick = this.now()
    this.enterStep(0, this.index === 0 ? 'start' : 'restart')
    this.runTimer()
    this.emit()
  }

  private runTimer() {
    this.stopTimer()
    this.timer = setInterval(() => this.tick(), 100)
  }
  private stopTimer() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  /** Advance by real elapsed time. Public so tests (and a visibility catch-up) can drive it. */
  tick() {
    if (this.status !== 'running') {
      return
    }
    const t = this.now()
    this.stepElapsed += Math.max(0, t - this.lastTick)
    this.lastTick = t
    for (let guard = 0; guard < this.steps.length + 2 && this.status === 'running'; guard++) {
      const step = this.steps[this.index]
      if (!this.holdFired && step.holdAtSec != null && this.stepElapsed >= step.holdAtSec * 1000) {
        this.holdFired = true
        this.h.onHold?.(this.index)
      }
      if (
        !this.sideFired &&
        step.sideSwitchAtSec != null &&
        this.stepElapsed >= step.sideSwitchAtSec * 1000
      ) {
        this.sideFired = true
        this.h.onSideSwitch?.(this.index)
      }
      if (this.stepElapsed < step.sec * 1000) {
        break
      }
      const carry = this.stepElapsed - step.sec * 1000
      if (this.index >= this.steps.length - 1) {
        this.status = 'complete'
        this.stopTimer()
        this.h.onComplete?.()
        break
      }
      this.enterStep(this.index + 1, 'advance')
      this.stepElapsed = carry
    }
    this.emit()
  }

  pause() {
    if (this.status !== 'running') {
      return
    }
    this.tick()
    if (this.status !== 'running') {
      return
    }
    this.status = 'paused'
    this.stopTimer()
    this.emit()
  }

  resume() {
    if (this.status !== 'paused') {
      return
    }
    this.status = 'running'
    this.lastTick = this.now()
    this.runTimer()
    this.emit()
  }

  next() {
    if (this.status === 'idle' || this.status === 'complete') {
      return
    }
    const wasPaused = this.status === 'paused'
    if (this.index >= this.steps.length - 1) {
      this.status = 'complete'
      this.stopTimer()
      this.h.onComplete?.()
      this.emit()
      return
    }
    this.lastTick = this.now()
    this.enterStep(this.index + 1, 'skip')
    if (wasPaused) {
      this.status = 'paused'
    }
    this.emit()
  }

  /** Back: restart the current step if it is more than 3 s in, otherwise go to the previous step. */
  previous() {
    if (this.status === 'idle' || this.status === 'complete') {
      return
    }
    const wasPaused = this.status === 'paused'
    this.lastTick = this.now()
    if (this.stepElapsed > 3000 || this.index === 0) {
      this.enterStep(this.index, 'back')
    } else {
      this.enterStep(this.index - 1, 'back')
    }
    if (wasPaused) {
      this.status = 'paused'
    }
    this.emit()
  }

  dispose() {
    this.stopTimer()
    this.listeners.clear()
  }
}
