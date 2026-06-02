import { Vibration } from 'react-native'
import { SessionClock } from '../sessionClock'
import type { ScheduledPose } from '../../data/yoga-types'

beforeAll(() => {
  jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {})
})

const shortSequence: ScheduledPose[] = [
  { pose_slug: 'cat', duration_seconds: 20 },
  { pose_slug: 'dog', duration_seconds: 20 },
  { pose_slug: 'child', duration_seconds: 20 },
  { pose_slug: 'corpse', duration_seconds: 30 },
]

describe('SessionClock (imperative)', () => {
  let clock: SessionClock

  beforeEach(() => {
    jest.useFakeTimers()
    clock = new SessionClock()
    clock.load(shortSequence, 8)
  })

  afterEach(() => {
    clock.dispose()
    jest.useRealTimers()
  })

  it('single next during rest jumps to hold on next pose', () => {
    clock.play()
    clock.next()
    expect(clock.getSnapshot().phase).toBe('rest')

    clock.next()

    const s = clock.getSnapshot()
    expect(s.phase).toBe('hold')
    expect(s.state).toBe('playing')
    expect(s.currentPoseIndex).toBe(1)
    expect(s.isResting).toBe(false)
    expect(s.timeRemaining).toBe(20)
  })

  it('double next during rest does not hang — clock keeps ticking', () => {
    clock.play()
    clock.next()
    expect(clock.getSnapshot().phase).toBe('rest')

    clock.next()
    clock.next()

    const afterSkip = clock.getSnapshot()
    expect(afterSkip.phase).not.toBe('paused')
    expect(afterSkip.currentPoseIndex).toBeGreaterThanOrEqual(1)

    const before =
      afterSkip.phase === 'rest' ? afterSkip.restTimeRemaining : afterSkip.timeRemaining

    jest.advanceTimersByTime(1000)
    const afterTick = clock.getSnapshot()
    const after = afterTick.phase === 'rest' ? afterTick.restTimeRemaining : afterTick.timeRemaining

    expect(after).toBeLessThan(before)
  })

  it('rest ticks down without pressing anything', () => {
    clock.play()
    clock.next()
    expect(clock.getSnapshot().restTimeRemaining).toBe(8)

    jest.advanceTimersByTime(3000)
    expect(clock.getSnapshot().restTimeRemaining).toBe(5)
    expect(clock.getSnapshot().phase).toBe('rest')
  })

  it('pause then play resumes rest phase', () => {
    clock.play()
    clock.next()
    clock.pause()
    expect(clock.getSnapshot().phase).toBe('paused')

    jest.advanceTimersByTime(5000)
    expect(clock.getSnapshot().restTimeRemaining).toBe(8)

    clock.play()
    expect(clock.getSnapshot().phase).toBe('rest')

    jest.advanceTimersByTime(1000)
    expect(clock.getSnapshot().restTimeRemaining).toBe(7)
  })
})
