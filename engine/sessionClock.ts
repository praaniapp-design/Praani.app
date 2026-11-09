import { Vibration } from 'react-native'
import { POSE_MAP } from '../data/yoga/normalized-loader'
import type { ScheduledPose, YogaPose } from '../data/yoga-types'

const SIDE_SWITCH_SECONDS = 3

/** Internal phases — not tied to React render timing. */
export type SessionPhase = 'idle' | 'paused' | 'hold' | 'rest' | 'side_switch' | 'complete'

/** Legacy states consumed by GuidedSessionScreen. */
export type SessionTransportState =
  | 'idle'
  | 'playing'
  | 'paused'
  | 'rest'
  | 'side_switch'
  | 'complete'

export interface SessionClockSnapshot {
  version: number
  phase: SessionPhase
  state: SessionTransportState
  currentPoseIndex: number
  segmentIndex: 0 | 1
  timeRemaining: number
  restTimeRemaining: number
  sideSwitchRemaining: number
  isResting: boolean
  isSideSwitch: boolean
  totalDuration: number
  progress: number
  totalProgress: number
  currentPose: YogaPose | null
  nextPose: YogaPose | null
}

function splitBilateral(total: number, _side: string | undefined) {
  // Side-switch cues are disabled — all poses run their full duration
  return { first: total, second: 0 }
}

function splitsFor(sequence: ScheduledPose[], index: number) {
  const item = sequence[index]
  const pose = item ? POSE_MAP[item.pose_slug] : null
  return splitBilateral(item?.duration_seconds ?? 0, pose?.side)
}

function transportState(phase: SessionPhase): SessionTransportState {
  if (phase === 'hold') {
    return 'playing'
  }
  if (
    phase === 'idle' ||
    phase === 'paused' ||
    phase === 'rest' ||
    phase === 'side_switch' ||
    phase === 'complete'
  ) {
    return phase
  }
  return 'playing'
}

function isClockRunning(phase: SessionPhase): boolean {
  return phase === 'hold' || phase === 'rest' || phase === 'side_switch'
}

/**
 * Imperative session timer — one interval for the whole active session.
 * React only subscribes to snapshots; skips never restart or clear the clock.
 */
export class SessionClock {
  private listeners = new Set<() => void>()
  private version = 0
  private tickId: ReturnType<typeof setInterval> | null = null

  private sequence: ScheduledPose[] = []
  private restBetween = 5
  private phase: SessionPhase = 'idle'
  private poseIndex = 0
  private segIndex: 0 | 1 = 0
  private holdRemaining = 0
  private restRemaining = 0
  private sideSwitchRemaining = 0
  private firstSeg = 0
  private secondSeg = 0
  private resumePhase: SessionPhase = 'hold'
  private playBell: (() => void) | null = null
  private cachedSnapshot: SessionClockSnapshot | null = null
  private cachedVersion = -1

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  setBellHandler(handler: () => void) {
    this.playBell = handler
  }

  load(sequence: ScheduledPose[], restBetweenPoses: number) {
    this.stopTick()
    this.sequence = sequence
    this.restBetween = restBetweenPoses
    const sp = splitsFor(sequence, 0)
    this.phase = 'idle'
    this.poseIndex = 0
    this.segIndex = 0
    this.holdRemaining = sp.first
    this.restRemaining = 0
    this.sideSwitchRemaining = 0
    this.firstSeg = sp.first
    this.secondSeg = sp.second
    this.bump()
  }

  dispose() {
    this.stopTick()
    this.listeners.clear()
  }

  getSnapshot(): SessionClockSnapshot {
    if (this.cachedSnapshot && this.cachedVersion === this.version) {
      return this.cachedSnapshot
    }

    const seq = this.sequence
    const state = transportState(this.phase)
    const isResting = this.phase === 'rest'
    const isSideSwitch = this.phase === 'side_switch'
    const currentPose = POSE_MAP[seq[this.poseIndex]?.pose_slug] ?? null
    const nextPose = POSE_MAP[seq[this.poseIndex + 1]?.pose_slug] ?? null

    const totalDuration =
      seq.reduce((acc, p) => acc + p.duration_seconds, 0) +
      this.restBetween * Math.max(0, seq.length - 1)

    let elapsed = 0
    for (let i = 0; i < this.poseIndex; i++) {
      const p = seq[i]
      elapsed += p.duration_seconds + this.restBetween
    }

    const cur = seq[this.poseIndex]
    const curPose = cur ? POSE_MAP[cur.pose_slug] : null
    const bilateral = curPose?.side === 'both'

    if (bilateral) {
      if (this.phase === 'side_switch') {
        elapsed += this.firstSeg
      } else if (this.segIndex === 0) {
        elapsed += this.firstSeg - this.holdRemaining
      } else {
        elapsed += this.firstSeg + SIDE_SWITCH_SECONDS + (this.secondSeg - this.holdRemaining)
      }
    } else if (!isResting) {
      elapsed += (cur?.duration_seconds ?? 0) - this.holdRemaining
    } else {
      elapsed += this.firstSeg
      elapsed += this.restBetween - this.restRemaining
    }

    const denomRing = isSideSwitch
      ? SIDE_SWITCH_SECONDS
      : isResting
      ? this.restBetween
      : this.segIndex === 0 && bilateral
      ? this.firstSeg
      : bilateral && this.segIndex === 1
      ? this.secondSeg
      : cur?.duration_seconds ?? 1

    const numerRing = isSideSwitch
      ? this.sideSwitchRemaining
      : isResting
      ? this.restRemaining
      : this.holdRemaining

    this.cachedSnapshot = {
      version: this.version,
      phase: this.phase,
      state,
      currentPoseIndex: this.poseIndex,
      segmentIndex: this.segIndex,
      timeRemaining: this.holdRemaining,
      restTimeRemaining: this.restRemaining,
      sideSwitchRemaining: this.sideSwitchRemaining,
      isResting,
      isSideSwitch,
      totalDuration,
      progress: denomRing > 0 ? numerRing / denomRing : 1,
      totalProgress: totalDuration > 0 ? Math.min(elapsed / totalDuration, 1) : 0,
      currentPose,
      nextPose,
    }
    this.cachedVersion = this.version
    return this.cachedSnapshot
  }

  play() {
    if (this.phase === 'idle') {
      this.phase = 'hold'
      this.ensureTick()
      this.bump()
      return
    }
    if (this.phase === 'paused') {
      this.phase = isClockRunning(this.resumePhase) ? this.resumePhase : 'hold'
      this.ensureTick()
      this.bump()
    }
  }

  pause() {
    if (!isClockRunning(this.phase)) {
      return
    }
    this.resumePhase = this.phase
    this.phase = 'paused'
    this.stopTick()
    this.bump()
  }

  /** User pressed forward — one synchronous transition; safe to call twice in a row. */
  next() {
    if (this.phase === 'idle' || this.phase === 'complete') {
      return
    }
    this.applySkip()
    if (isClockRunning(this.phase)) {
      // Restart the 1 s interval on a skip so the new phase gets whole seconds from the tap
      // (voice cues are placed on these ticks).
      this.stopTick()
      this.ensureTick()
    }
    this.bump()
  }

  previous() {
    if (this.poseIndex === 0 && this.segIndex === 0) {
      return
    }
    const wasPaused = this.phase === 'paused'
    // Same as next(): a pose re-entered with back starts on a fresh 1 s interval.
    this.stopTick()

    if (this.segIndex === 1) {
      const sp = splitsFor(this.sequence, this.poseIndex)
      this.segIndex = 0
      this.holdRemaining = sp.first
      this.phase = wasPaused ? 'paused' : 'hold'
      if (!wasPaused) {
        this.ensureTick()
      }
      this.bump()
      return
    }

    const prev = this.poseIndex - 1
    const sp = splitsFor(this.sequence, prev)
    this.poseIndex = prev
    this.segIndex = 0
    this.holdRemaining = sp.first
    this.firstSeg = sp.first
    this.secondSeg = sp.second
    this.phase = wasPaused ? 'paused' : 'hold'
    if (!wasPaused) {
      this.ensureTick()
    }
    this.bump()
  }

  restart() {
    this.stopTick()
    this.load(this.sequence, this.restBetween)
  }

  private bump() {
    this.version += 1
    this.listeners.forEach((l) => l())
  }

  private ensureTick() {
    if (this.tickId !== null) {
      return
    }
    this.tickId = setInterval(() => this.onTick(), 1000)
  }

  private stopTick() {
    if (this.tickId !== null) {
      clearInterval(this.tickId)
      this.tickId = null
    }
  }

  private onTick() {
    if (this.phase === 'hold') {
      if (this.holdRemaining > 1) {
        this.holdRemaining -= 1
      } else {
        this.holdRemaining = 0
        this.autoAfterHold()
      }
    } else if (this.phase === 'rest') {
      if (this.restRemaining > 1) {
        this.restRemaining -= 1
      } else {
        this.restRemaining = 0
        this.skipRestToHold()
      }
    } else if (this.phase === 'side_switch') {
      if (this.sideSwitchRemaining > 1) {
        this.sideSwitchRemaining -= 1
      } else {
        this.sideSwitchRemaining = 0
        this.finishSideSwitch()
      }
    } else {
      return
    }
    this.bump()
  }

  private applySkip() {
    switch (this.phase) {
      case 'rest':
        this.skipRestToHold()
        break
      case 'side_switch':
        this.finishSideSwitch()
        break
      case 'hold':
        this.skipHold()
        break
      case 'paused':
        this.skipWhilePaused()
        break
      default:
        break
    }
  }

  private skipHold() {
    const item = this.sequence[this.poseIndex]
    const pose = item ? POSE_MAP[item.pose_slug] : null
    const sp = splitsFor(this.sequence, this.poseIndex)

    if (pose?.side === 'both' && this.segIndex === 0 && sp.second > 0) {
      this.playBell?.()
      this.phase = 'side_switch'
      this.sideSwitchRemaining = SIDE_SWITCH_SECONDS
      return
    }

    this.beginRestOrAdvance()
  }

  private skipWhilePaused() {
    const item = this.sequence[this.poseIndex]
    const pose = item ? POSE_MAP[item.pose_slug] : null
    const sp = splitsFor(this.sequence, this.poseIndex)

    if (pose?.side === 'both' && this.segIndex === 0 && sp.second > 0) {
      this.segIndex = 1
      this.holdRemaining = sp.second
      this.phase = 'paused'
      return
    }

    const nextIdx = this.poseIndex + 1
    if (nextIdx >= this.sequence.length) {
      this.complete()
      return
    }
    this.applyPose(nextIdx)
    this.phase = 'paused'
  }

  private autoAfterHold() {
    const item = this.sequence[this.poseIndex]
    const pose = item ? POSE_MAP[item.pose_slug] : null
    const sp = splitsFor(this.sequence, this.poseIndex)

    if (pose?.side === 'both' && this.segIndex === 0 && sp.second > 0) {
      this.playBell?.()
      this.phase = 'side_switch'
      this.sideSwitchRemaining = SIDE_SWITCH_SECONDS
      return
    }

    this.beginRestOrAdvance()
  }

  private beginRestOrAdvance() {
    const nextIdx = this.poseIndex + 1
    if (nextIdx >= this.sequence.length) {
      this.complete()
      return
    }

    this.playBell?.()

    if (this.restBetween <= 0) {
      this.applyPose(nextIdx)
      this.phase = 'hold'
      return
    }

    this.phase = 'rest'
    this.restRemaining = this.restBetween
  }

  private skipRestToHold() {
    const nextIdx = this.poseIndex + 1
    if (nextIdx >= this.sequence.length) {
      this.complete()
      return
    }
    this.applyPose(nextIdx)
    this.phase = 'hold'
    this.restRemaining = 0
  }

  private finishSideSwitch() {
    const sp = splitsFor(this.sequence, this.poseIndex)
    this.segIndex = 1
    this.holdRemaining = sp.second
    this.phase = 'hold'
  }

  private applyPose(index: number) {
    const sp = splitsFor(this.sequence, index)
    this.poseIndex = index
    this.segIndex = 0
    this.holdRemaining = sp.first
    this.firstSeg = sp.first
    this.secondSeg = sp.second
  }

  private complete() {
    this.stopTick()
    this.phase = 'complete'
    Vibration.vibrate(500)
  }
}
