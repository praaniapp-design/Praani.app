import { useState, useEffect, useRef, useCallback } from 'react'
import { Vibration } from 'react-native'
import { Audio } from 'expo-av'
import { ScheduledPose, POSE_MAP, YogaPose } from '../data/yoga-data'

const SIDE_SWITCH_SECONDS = 3

type SessionState = 'idle' | 'playing' | 'paused' | 'rest' | 'side_switch' | 'complete'

interface UseSessionTimerReturn {
  state: SessionState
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
}

function splitBilateralDuration(
  total: number,
  side: string | undefined
): { first: number; second: number } {
  if (side !== 'both') return { first: total, second: 0 }
  const first = Math.ceil(total / 2)
  return { first, second: total - first }
}

function readSplits(sequence: ScheduledPose[], poseIndex: number) {
  const item = sequence[poseIndex]
  const pose = item ? POSE_MAP[item.pose_slug] : null
  return splitBilateralDuration(item?.duration_seconds ?? 0, pose?.side)
}

export function useSessionTimer(
  sequence: ScheduledPose[],
  restBetweenPoses: number = 5
): UseSessionTimerReturn {
  const [state, setState] = useState<SessionState>('idle')
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0)
  const [segmentIndex, setSegmentIndex] = useState<0 | 1>(0)
  const [timeRemaining, setTimeRemaining] = useState(() => readSplits(sequence, 0).first)
  const [isResting, setIsResting] = useState(false)
  const [restTimeRemaining, setRestTimeRemaining] = useState(0)
  const [sideSwitchRemaining, setSideSwitchRemaining] = useState(0)
  const [firstSegDur, setFirstSegDur] = useState(() => readSplits(sequence, 0).first)
  const [secondSegDur, setSecondSegDur] = useState(() => readSplits(sequence, 0).second)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const soundRef = useRef<Audio.Sound | null>(null)
  const sequenceRef = useRef(sequence)
  const restBetweenRef = useRef(restBetweenPoses)
  const segRef = useRef(segmentIndex)
  const idxRef = useRef(currentPoseIndex)

  sequenceRef.current = sequence
  restBetweenRef.current = restBetweenPoses
  segRef.current = segmentIndex
  idxRef.current = currentPoseIndex

  const seqKey = sequence.map((s) => `${s.pose_slug}:${s.duration_seconds}`).join('|')
  useEffect(() => {
    const sp = readSplits(sequence, 0)
    setFirstSegDur(sp.first)
    setSecondSegDur(sp.second)
    setTimeRemaining(sp.first)
    setCurrentPoseIndex(0)
    setSegmentIndex(0)
    setIsResting(false)
    setState('idle')
  }, [seqKey, sequence])

  useEffect(() => {
    Audio.Sound.createAsync(require('../assets/audio/cuebell1.mp3'), { shouldPlay: false })
      .then(({ sound }) => {
        soundRef.current = sound
      })
      .catch((err) => console.warn('Audio failed to load', err))

    return () => {
      soundRef.current?.unloadAsync()
    }
  }, [])

  const playBell = useCallback(async () => {
    try {
      await soundRef.current?.replayAsync()
      Vibration.vibrate(100)
    } catch (_) {}
  }, [])

  const applyPoseIndex = useCallback((idx: number) => {
    const seq = sequenceRef.current
    const sp = readSplits(seq, idx)
    setFirstSegDur(sp.first)
    setSecondSegDur(sp.second)
    setTimeRemaining(sp.first)
    setSegmentIndex(0)
    setCurrentPoseIndex(idx)
  }, [])

  const advanceToNextPose = useCallback(() => {
    const seq = sequenceRef.current
    const nextIndex = idxRef.current + 1
    if (nextIndex >= seq.length) {
      setState('complete')
      Vibration.vibrate(500)
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    playBell()
    setIsResting(true)
    setRestTimeRemaining(restBetweenRef.current)
    setState('rest')
    setSegmentIndex(0)
  }, [playBell])

  const beginSideSwitch = useCallback(() => {
    playBell()
    setSideSwitchRemaining(SIDE_SWITCH_SECONDS)
    setState('side_switch')
  }, [playBell])

  useEffect(() => {
    if (state === 'playing') {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((t) => {
          if (t > 1) return t - 1
          const seq = sequenceRef.current
          const i = idxRef.current
          const item = seq[i]
          const pose = item ? POSE_MAP[item.pose_slug] : null
          const bilateral = pose?.side === 'both'
          const seg = segRef.current
          const sp = readSplits(seq, i)

          if (bilateral && seg === 0 && sp.second > 0) {
            beginSideSwitch()
            return 0
          }
          advanceToNextPose()
          return 0
        })
      }, 1000)
    } else if (state === 'rest') {
      intervalRef.current = setInterval(() => {
        setRestTimeRemaining((r) => {
          if (r > 1) return r - 1
          const seq = sequenceRef.current
          const nextIdx = idxRef.current + 1
          applyPoseIndex(nextIdx)
          setIsResting(false)
          setState('playing')
          return 0
        })
      }, 1000)
    } else if (state === 'side_switch') {
      intervalRef.current = setInterval(() => {
        setSideSwitchRemaining((s) => {
          if (s > 1) return s - 1
          setSegmentIndex(1)
          const seq = sequenceRef.current
          const sp = readSplits(seq, idxRef.current)
          setTimeRemaining(sp.second)
          setState('playing')
          return 0
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [state, advanceToNextPose, beginSideSwitch, applyPoseIndex])

  const play = () => {
    if (state === 'idle' || state === 'paused') setState('playing')
  }

  const pause = () => {
    if (state === 'playing' || state === 'rest' || state === 'side_switch') setState('paused')
  }

  const next = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    const seq = sequenceRef.current
    const i = idxRef.current
    const pose = seq[i] ? POSE_MAP[seq[i].pose_slug] : null
    const sp = readSplits(seq, i)

    if (state === 'side_switch') {
      setSegmentIndex(1)
      setTimeRemaining(sp.second)
      setState('playing')
      return
    }
    if (pose?.side === 'both' && segRef.current === 0 && sp.second > 0) {
      beginSideSwitch()
      return
    }
    advanceToNextPose()
  }

  const previous = () => {
    if (idxRef.current === 0 && segRef.current === 0) return
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (segRef.current === 1) {
      setSegmentIndex(0)
      setTimeRemaining(firstSegDur)
      setIsResting(false)
      setState('playing')
      return
    }
    const prev = idxRef.current - 1
    applyPoseIndex(prev)
    setIsResting(false)
    setState('playing')
  }

  const restart = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    applyPoseIndex(0)
    setIsResting(false)
    setState('idle')
  }

  const seq = sequence
  const currentPose = POSE_MAP[seq[currentPoseIndex]?.pose_slug] ?? null
  const nextPose = POSE_MAP[seq[currentPoseIndex + 1]?.pose_slug] ?? null

  const totalDuration =
    seq.reduce((acc, p) => {
      const pose = POSE_MAP[p.pose_slug]
      const extra = pose?.side === 'both' ? SIDE_SWITCH_SECONDS : 0
      return acc + p.duration_seconds + extra
    }, 0) +
    restBetweenPoses * Math.max(0, seq.length - 1)

  const elapsedForIndex = (idx: number) => {
    let e = 0
    for (let i = 0; i < idx; i++) {
      const p = seq[i]
      const pose = POSE_MAP[p.pose_slug]
      e += p.duration_seconds + (pose?.side === 'both' ? SIDE_SWITCH_SECONDS : 0) + restBetweenPoses
    }
    return e
  }

  let elapsed = elapsedForIndex(currentPoseIndex)
  const cur = seq[currentPoseIndex]
  const curPose = cur ? POSE_MAP[cur.pose_slug] : null
  const bilateral = curPose?.side === 'both'

  if (bilateral) {
    if (state === 'side_switch') {
      elapsed += firstSegDur
    } else if (segmentIndex === 0) {
      elapsed += firstSegDur - timeRemaining
    } else {
      elapsed += firstSegDur + SIDE_SWITCH_SECONDS + (secondSegDur - timeRemaining)
    }
  } else if (!isResting) {
    elapsed += (cur?.duration_seconds ?? 0) - timeRemaining
  } else {
    elapsed += firstSegDur
    elapsed += restBetweenPoses - restTimeRemaining
  }

  const denomRing =
    state === 'side_switch'
      ? SIDE_SWITCH_SECONDS
      : isResting
      ? restBetweenPoses
      : segmentIndex === 0 && bilateral
      ? firstSegDur
      : bilateral && segmentIndex === 1
      ? secondSegDur
      : cur?.duration_seconds ?? 1

  const numerRing =
    state === 'side_switch' ? sideSwitchRemaining : isResting ? restTimeRemaining : timeRemaining

  const progress = denomRing > 0 ? numerRing / denomRing : 1
  const totalProgress = totalDuration > 0 ? Math.min(elapsed / totalDuration, 1) : 0

  return {
    state,
    currentPoseIndex,
    timeRemaining,
    totalDuration,
    isResting,
    restTimeRemaining,
    isSideSwitch: state === 'side_switch',
    sideSwitchRemaining,
    segmentIndex,
    progress,
    totalProgress,
    currentPose,
    nextPose,
    play,
    pause,
    next,
    previous,
    restart,
  }
}
