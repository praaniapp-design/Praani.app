/**
 * Places the voice cues of one Yoga class on the SAME clock the user sees.
 *
 * It never runs its own session timer. It is told about every SessionClock snapshot (each 1 s tick and every
 * play / pause / skip / back / restart), and on each one it arms only the cues that fall inside the coming second,
 * measured from that tick. So the cue for second 21.75 of a pose plays 0.75 s after the timer shows second 21,
 * whatever happened before (pauses, skips, a throttled background tab). A paused clip resumes where it stopped;
 * leaving a pose (skip, back, rest, finish) cuts the clip, so two clips can never overlap and no clip from one
 * pose can play over the next.
 */
import type { StudioVoiceCourse } from '../data/yoga/voice/studioYogaVoice'

export type CuePlayer = {
  play(clip: string): void
  pause(): void
  resume(): void
  stop(): void
}

export type ClockView = {
  state: 'idle' | 'playing' | 'paused' | 'rest' | 'side_switch' | 'complete'
  currentPoseIndex: number
  timeRemaining: number
}

type Timers = {
  set: (fn: () => void, ms: number) => unknown
  clear: (id: unknown) => void
}

const defaultTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
}

export class StudioVoiceScheduler {
  private visit = -1
  private lastPos = -1
  private lastState: ClockView['state'] = 'idle'
  private fired = new Set<number>()
  private pending = new Map<number, unknown>()
  private disposed = false

  constructor(
    private course: StudioVoiceCourse,
    private player: CuePlayer,
    private timers: Timers = defaultTimers
  ) {}

  observe(v: ClockView) {
    if (this.disposed) {
      return
    }
    const prevState = this.lastState
    this.lastState = v.state

    if (v.state === 'paused') {
      this.clearPending()
      this.player.pause()
      // A skip / back while paused moves to another pose: drop the paused clip so play() does not resume it.
      if (v.currentPoseIndex !== this.visit) {
        this.resetVisit(-1)
      }
      return
    }

    if (v.state !== 'playing') {
      // rest, side_switch, complete, idle (restart): nothing may keep talking.
      this.resetVisit(-1)
      return
    }

    const pose = this.course.poses[v.currentPoseIndex]
    if (!pose) {
      this.resetVisit(-1)
      return
    }
    const pos = pose.seconds - v.timeRemaining
    const newVisit = v.currentPoseIndex !== this.visit || pos < this.lastPos
    if (newVisit) {
      this.resetVisit(v.currentPoseIndex)
    } else if (prevState === 'paused') {
      this.player.resume()
    }
    this.lastPos = pos

    pose.cues.forEach((cue, j) => {
      if (this.fired.has(j) || this.pending.has(j)) {
        return
      }
      if (cue.at < pos) {
        // Missed (should not happen: the clock steps one second at a time). Never play a cue late.
        this.fired.add(j)
        return
      }
      if (cue.at >= pos + 1) {
        return
      }
      const delay = Math.max(0, Math.round((cue.at - pos) * 1000))
      const id = this.timers.set(() => {
        this.pending.delete(j)
        if (this.disposed || this.visit !== v.currentPoseIndex) {
          return
        }
        this.fired.add(j)
        this.player.play(cue.clip)
      }, delay)
      this.pending.set(j, id)
    })
  }

  dispose() {
    this.disposed = true
    this.clearPending()
    this.player.stop()
  }

  private resetVisit(index: number) {
    this.clearPending()
    this.player.stop()
    this.fired.clear()
    this.visit = index
    this.lastPos = -1
  }

  private clearPending() {
    this.pending.forEach((id) => this.timers.clear(id))
    this.pending.clear()
  }
}
