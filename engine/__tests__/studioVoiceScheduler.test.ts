/**
 * Drives every visible voiced Yoga class through the real SessionClock with fake timers and checks that each
 * voice cue plays at the exact on-timer second it was planned for, including after pause / resume / skip / back.
 */
import { Vibration } from 'react-native'
import { SessionClock } from '../sessionClock'
import { StudioVoiceScheduler, type CuePlayer } from '../studioVoiceScheduler'
import {
  STUDIO_VOICE_COURSES,
  STUDIO_VOICE_COURSE_IDS,
} from '../../data/yoga/voice/studioYogaVoice'
import { getStudioSession } from '../../data/yoga/studio-library'

type Ev = { t: number; kind: 'play' | 'pause' | 'resume' | 'stop'; clip?: string }

function rig(courseId: string) {
  const course = getStudioSession(courseId)!
  const plan = STUDIO_VOICE_COURSES[courseId]
  const log: Ev[] = []
  const player: CuePlayer = {
    play: (clip) => log.push({ t: Date.now(), kind: 'play', clip }),
    pause: () => log.push({ t: Date.now(), kind: 'pause' }),
    resume: () => log.push({ t: Date.now(), kind: 'resume' }),
    stop: () => log.push({ t: Date.now(), kind: 'stop' }),
  }
  const clock = new SessionClock()
  const sched = new StudioVoiceScheduler(plan, player)
  clock.subscribe(() => sched.observe(clock.getSnapshot()))
  clock.load(course.scheduled, course.rest_between_poses)
  // Pose start times, measured from the clock itself (first snapshot in hold for each index).
  const starts = new Map<number, number>()
  clock.subscribe(() => {
    const s = clock.getSnapshot()
    if (s.state === 'playing' && !starts.has(s.currentPoseIndex)) {
      starts.set(s.currentPoseIndex, Date.now())
    }
  })
  return { course, plan, log, clock, sched, starts }
}

beforeAll(() => {
  jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {})
})
beforeEach(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-11-09T10:00:00Z'))
})
afterEach(() => jest.useRealTimers())

describe('voice cues ride the session clock', () => {
  it.each(STUDIO_VOICE_COURSE_IDS.map((id) => [id]))(
    '%s: full play-through, every cue on its second, timer length == plan',
    (id) => {
      const { plan, log, clock, starts } = rig(id)
      const t0 = Date.now()
      clock.play()
      let guard = 0
      while (clock.getSnapshot().phase !== 'complete' && guard < 40000) {
        jest.advanceTimersByTime(50)
        guard++
      }
      expect(clock.getSnapshot().phase).toBe('complete')
      expect(Math.round((Date.now() - t0) / 1000)).toBe(plan.totalSec)
      const plays = log.filter((e) => e.kind === 'play')
      const want = plan.poses.flatMap((p, i) => p.cues.map((c) => ({ i, c })))
      expect(plays.map((p) => p.clip)).toEqual(want.map((w) => w.c.clip))
      want.forEach((w, k) => {
        const at = (plays[k].t - starts.get(w.i)!) / 1000
        expect(Math.abs(at - w.c.at)).toBeLessThanOrEqual(0.051)
      })
      // Pose start times follow the plan exactly (poses + rests).
      let s = 0
      plan.poses.forEach((p, i) => {
        expect((starts.get(i)! - t0) / 1000).toBe(s)
        s += p.seconds + plan.rest
      })
    }
  )

  it('pause mid-cue pauses the clip, resume continues it, later cues shift by the pause', () => {
    const { plan, log, clock, starts } = rig('morning-flow')
    clock.play()
    const holdAt = plan.poses[0].cues[1].at // hold cue of Mountain
    jest.advanceTimersByTime(2000) // inside the enter clip
    clock.pause()
    expect(log[log.length - 1].kind).toBe('pause')
    jest.advanceTimersByTime(30_000) // nothing plays while paused
    expect(log.filter((e) => e.kind === 'play')).toHaveLength(1)
    clock.play()
    expect(log[log.length - 1].kind).toBe('resume')
    jest.advanceTimersByTime(60_000)
    const hold = log.filter((e) => e.kind === 'play')[1]
    expect(hold.clip).toBe(plan.poses[0].cues[1].clip)
    expect(Math.abs((hold.t - starts.get(0)!) / 1000 - (holdAt + 30))).toBeLessThanOrEqual(0.051)
  })

  it('skip cuts the clip and starts the next pose with its setup cue on a fresh second', () => {
    const { plan, log, clock } = rig('energy-sun-12')
    clock.play()
    jest.advanceTimersByTime(3300)
    clock.next() // -> rest
    expect(log[log.length - 1].kind).toBe('stop')
    clock.next() // -> pose 1 hold
    const tSkip = Date.now()
    jest.advanceTimersByTime(10)
    const p = log.filter((e) => e.kind === 'play')
    expect(p[p.length - 1].clip).toBe(plan.poses[1].cues[0].clip)
    expect(p[p.length - 1].t - tSkip).toBeLessThanOrEqual(10)
    // the pose's hold cue lands on its planned second from the skip
    jest.advanceTimersByTime(plan.poses[1].cues[1].at * 1000)
    const after = log.filter((e) => e.kind === 'play')
    expect(after[after.length - 1].clip).toBe(plan.poses[1].cues[1].clip)
    expect(
      Math.abs(after[after.length - 1].t - tSkip - plan.poses[1].cues[1].at * 1000)
    ).toBeLessThanOrEqual(15)
  })

  it('back restarts the earlier pose from its setup cue; skip while paused never resumes the old clip', () => {
    const { plan, log, clock } = rig('hip-opener')
    clock.play()
    jest.advanceTimersByTime(plan.poses[0].seconds * 1000 + plan.rest * 1000 + 2500) // into pose 1
    clock.previous()
    jest.advanceTimersByTime(20)
    const p = log.filter((e) => e.kind === 'play')
    expect(p[p.length - 1].clip).toBe(plan.poses[0].cues[0].clip)
    clock.pause()
    clock.next()
    expect(log[log.length - 1].kind).toBe('stop')
    clock.play()
    jest.advanceTimersByTime(20)
    expect(log.filter((e) => e.kind === 'resume')).toHaveLength(0)
    const q = log.filter((e) => e.kind === 'play')
    expect(q[q.length - 1].clip).toBe(plan.poses[1].cues[0].clip)
  })

  it('restart and dispose silence everything', () => {
    const { log, clock, sched } = rig('decompress-8')
    clock.play()
    jest.advanceTimersByTime(4000)
    clock.restart()
    expect(log[log.length - 1].kind).toBe('stop')
    clock.play()
    jest.advanceTimersByTime(1000)
    sched.dispose()
    const n = log.length
    jest.advanceTimersByTime(120_000)
    expect(log.slice(n).filter((e) => e.kind === 'play')).toHaveLength(0)
  })
})
