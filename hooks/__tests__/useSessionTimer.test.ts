import React from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { Vibration } from 'react-native'
import { useSessionTimer } from '../useSessionTimer'
import type { ScheduledPose } from '../../data/yoga-types'

jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({ sound: { replayAsync: jest.fn(), unloadAsync: jest.fn() } })
      ),
    },
  },
}))

beforeAll(() => {
  jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {})
})

const shortSequence: ScheduledPose[] = [
  { pose_slug: 'cat', duration_seconds: 20 },
  { pose_slug: 'dog', duration_seconds: 20 },
  { pose_slug: 'child', duration_seconds: 20 },
  { pose_slug: 'corpse', duration_seconds: 30 },
]

function mountTimer(sequence: ScheduledPose[], restBetweenPoses = 5) {
  const ref: { current: ReturnType<typeof useSessionTimer> | null } = { current: null }

  function Probe() {
    ref.current = useSessionTimer(sequence, restBetweenPoses)
    return null
  }

  act(() => {
    TestRenderer.create(React.createElement(Probe))
  })
  if (!ref.current) {
    throw new Error('hook failed to mount')
  }
  return ref
}

describe('useSessionTimer', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('starts idle and plays', () => {
    const ref = mountTimer(shortSequence, 5)
    expect(ref.current!.state).toBe('idle')
    act(() => ref.current!.play())
    expect(ref.current!.state).toBe('playing')
  })

  it('double next during rest does not freeze (same-frame taps)', () => {
    const ref = mountTimer(shortSequence, 8)

    act(() => ref.current!.play())
    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('rest')

    act(() => {
      ref.current!.next()
      ref.current!.next()
    })

    expect(ref.current!.currentPoseIndex).toBeGreaterThanOrEqual(1)
    expect(ref.current!.state).not.toBe('paused')

    const before =
      ref.current!.state === 'rest' ? ref.current!.restTimeRemaining : ref.current!.timeRemaining

    act(() => {
      jest.advanceTimersByTime(1000)
    })

    const after =
      ref.current!.state === 'rest' ? ref.current!.restTimeRemaining : ref.current!.timeRemaining
    expect(after).toBeLessThan(before)
  })

  it('single next during active rest advances pose and timer keeps running', () => {
    const ref = mountTimer(shortSequence, 8)

    act(() => ref.current!.play())
    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('rest')

    act(() => ref.current!.next())

    expect(ref.current!.state).toBe('playing')
    expect(ref.current!.currentPoseIndex).toBe(1)
    expect(ref.current!.isResting).toBe(false)

    act(() => {
      jest.advanceTimersByTime(2000)
    })
    expect(ref.current!.timeRemaining).toBe(18)
  })

  it('pause during rest then play resumes rest countdown', () => {
    const ref = mountTimer(shortSequence, 8)

    act(() => ref.current!.play())
    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('rest')

    act(() => ref.current!.pause())
    expect(ref.current!.state).toBe('paused')

    act(() => {
      jest.advanceTimersByTime(3000)
    })
    expect(ref.current!.restTimeRemaining).toBe(8)

    act(() => ref.current!.play())
    expect(ref.current!.state).toBe('rest')

    act(() => {
      jest.advanceTimersByTime(1000)
    })
    expect(ref.current!.restTimeRemaining).toBe(7)
  })

  it('two separate next taps during rest advance two steps', () => {
    const ref = mountTimer(shortSequence, 8)

    act(() => ref.current!.play())
    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('rest')

    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('playing')
    expect(ref.current!.currentPoseIndex).toBe(1)

    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('rest')
    expect(ref.current!.currentPoseIndex).toBe(1)

    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('playing')
    expect(ref.current!.currentPoseIndex).toBe(2)
  })

  it('rest countdown ticks down automatically', () => {
    const ref = mountTimer(shortSequence, 8)

    act(() => ref.current!.play())
    act(() => ref.current!.next())
    expect(ref.current!.restTimeRemaining).toBe(8)

    act(() => {
      jest.advanceTimersByTime(3000)
    })
    expect(ref.current!.restTimeRemaining).toBe(5)
    expect(ref.current!.state).toBe('rest')
  })

  it('pause then next advances pose while staying paused', () => {
    const ref = mountTimer(shortSequence, 5)

    act(() => ref.current!.play())
    act(() => ref.current!.pause())
    expect(ref.current!.state).toBe('paused')

    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('paused')
    expect(ref.current!.currentPoseIndex).toBe(1)
  })

  it('zero rest double next advances two poses without hanging', () => {
    const ref = mountTimer(shortSequence, 0)

    act(() => ref.current!.play())
    act(() => {
      ref.current!.next()
      ref.current!.next()
    })

    expect(ref.current!.state).toBe('playing')
    expect(ref.current!.currentPoseIndex).toBe(2)
    expect(ref.current!.isResting).toBe(false)
  })

  it('completes session after skipping through all poses', () => {
    const tiny: ScheduledPose[] = [
      { pose_slug: 'cat', duration_seconds: 10 },
      { pose_slug: 'corpse', duration_seconds: 10 },
    ]
    const ref = mountTimer(tiny, 0)

    act(() => ref.current!.play())
    act(() => ref.current!.next())
    expect(ref.current!.currentPoseIndex).toBe(1)

    act(() => ref.current!.next())
    expect(ref.current!.state).toBe('complete')
  })
})
