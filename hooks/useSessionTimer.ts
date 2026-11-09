import { useEffect, useRef, useSyncExternalStore, useCallback } from 'react'
import { Audio } from 'expo-av'
import { SessionClock } from '../engine/sessionClock'
import type { ScheduledPose, YogaPose } from '../data/yoga-types'

export type { SessionTransportState as SessionState } from '../engine/sessionClock'

export interface UseSessionTimerReturn {
  state: ReturnType<SessionClock['getSnapshot']>['state']
  currentPoseIndex: number
  timeRemaining: number
  totalDuration: number
  isResting: boolean
  restTimeRemaining: number
  isSideSwitch: boolean
  sideSwitchRemaining: number
  segmentIndex: 0 | 1
  progress: number
  totalProgress: number
  currentPose: YogaPose | null
  nextPose: YogaPose | null
  play: () => void
  pause: () => void
  next: () => void
  previous: () => void
  restart: () => void
  /** Stop the clock hard (leave / daily-flow skip). */
  dispose: () => void
  /** Synchronous snapshot listener (fires on every tick and transition, outside React render). */
  subscribeSnapshot: (fn: (snap: ReturnType<SessionClock['getSnapshot']>) => void) => () => void
}

export function useSessionTimer(
  sequence: ScheduledPose[],
  restBetweenPoses: number = 5
): UseSessionTimerReturn {
  const clockRef = useRef<SessionClock | null>(null)
  if (!clockRef.current) {
    clockRef.current = new SessionClock()
  }

  const seqKey = sequence.map((s) => `${s.pose_slug}:${s.duration_seconds}`).join('|')

  useEffect(() => {
    clockRef.current!.load(sequence, restBetweenPoses)
  }, [seqKey, sequence, restBetweenPoses])

  useEffect(() => {
    return () => clockRef.current?.dispose()
  }, [])

  useEffect(() => {
    const clock = clockRef.current!
    let sound: Audio.Sound | null = null

    Audio.Sound.createAsync(require('../assets/audio/cuebell1.mp3'), { shouldPlay: false })
      .then(({ sound: s }) => {
        sound = s
        clock.setBellHandler(() => {
          s.replayAsync().catch(() => {})
        })
      })
      .catch((err) => console.warn('Audio failed to load', err))

    return () => {
      clock.setBellHandler(() => {})
      sound?.unloadAsync()
    }
  }, [])

  const subscribe = useCallback((onStoreChange: () => void) => {
    return clockRef.current!.subscribe(onStoreChange)
  }, [])

  const getSnapshot = useCallback(() => clockRef.current!.getSnapshot(), [])

  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const play = useCallback(() => clockRef.current!.play(), [])
  const pause = useCallback(() => clockRef.current!.pause(), [])
  const next = useCallback(() => clockRef.current!.next(), [])
  const previous = useCallback(() => clockRef.current!.previous(), [])
  const restart = useCallback(() => clockRef.current!.restart(), [])
  const dispose = useCallback(() => clockRef.current?.dispose(), [])
  const subscribeSnapshot = useCallback(
    (fn: (snap: ReturnType<SessionClock['getSnapshot']>) => void) => {
      const clock = clockRef.current!
      return clock.subscribe(() => fn(clock.getSnapshot()))
    },
    []
  )

  return {
    state: snapshot.state,
    currentPoseIndex: snapshot.currentPoseIndex,
    timeRemaining: snapshot.timeRemaining,
    totalDuration: snapshot.totalDuration,
    isResting: snapshot.isResting,
    restTimeRemaining: snapshot.restTimeRemaining,
    isSideSwitch: snapshot.isSideSwitch,
    sideSwitchRemaining: snapshot.sideSwitchRemaining,
    segmentIndex: snapshot.segmentIndex,
    progress: snapshot.progress,
    totalProgress: snapshot.totalProgress,
    currentPose: snapshot.currentPose,
    nextPose: snapshot.nextPose,
    play,
    pause,
    next,
    previous,
    restart,
    dispose,
    subscribeSnapshot,
  }
}
