import { VoiceSessionClock } from '../voiceSessionClock'

function setup(steps: { sec: number; holdAtSec?: number; sideSwitchAtSec?: number }[]) {
  let t = 0
  const ev: string[] = []
  const c = new VoiceSessionClock(
    steps,
    {
      onStep: (i, r) => ev.push(`step${i}:${r}`),
      onHold: (i) => ev.push(`hold${i}`),
      onSideSwitch: (i) => ev.push(`side${i}`),
      onComplete: () => ev.push('done'),
    },
    () => t
  )
  const adv = (ms: number) => {
    t += ms
    c.tick()
  }
  return { c, ev, adv, advTo: (ms: number) => adv(ms) }
}

describe('VoiceSessionClock', () => {
  it('fires step, hold and complete events on the exact boundaries', () => {
    const { c, ev, adv } = setup([{ sec: 10, holdAtSec: 5 }, { sec: 4 }])
    c.start()
    expect(ev).toEqual(['step0:start'])
    adv(4900)
    expect(ev).toEqual(['step0:start'])
    adv(100)
    expect(ev).toEqual(['step0:start', 'hold0'])
    adv(5000)
    expect(ev.slice(-1)).toEqual(['step1:advance'])
    adv(4000)
    expect(ev.slice(-1)).toEqual(['done'])
    expect(c.getSnapshot().status).toBe('complete')
    expect(c.getSnapshot().totalProgress).toBe(1)
    c.dispose()
  })

  it('pause and resume do not lose or repeat time, and never re-fire a cue', () => {
    const { c, ev, adv } = setup([{ sec: 10, holdAtSec: 5 }])
    c.start()
    adv(6000)
    expect(ev).toContain('hold0')
    c.pause()
    adv(60000) // time passes while paused
    expect(c.getSnapshot().stepElapsedMs).toBe(6000)
    c.resume()
    adv(3900)
    expect(ev.filter((e) => e === 'hold0')).toHaveLength(1)
    expect(c.getSnapshot().status).toBe('running')
    adv(100)
    expect(ev.slice(-1)).toEqual(['done'])
    c.dispose()
  })

  it('fires the side-switch cue half-way through a two-sided step', () => {
    const { c, ev, adv } = setup([{ sec: 30, sideSwitchAtSec: 15 }])
    c.start()
    adv(14900)
    expect(ev).not.toContain('side0')
    adv(200)
    expect(ev).toContain('side0')
    c.dispose()
  })

  it('skip and back move between steps and replay that step cues', () => {
    const { c, ev, adv } = setup([{ sec: 10 }, { sec: 10, holdAtSec: 5 }, { sec: 10 }])
    c.start()
    c.next()
    expect(ev.slice(-1)).toEqual(['step1:skip'])
    adv(1000)
    c.previous() // within 3 s: previous step
    expect(ev.slice(-1)).toEqual(['step0:back'])
    adv(5000)
    c.previous() // more than 3 s in: restart this step
    expect(ev.slice(-1)).toEqual(['step0:back'])
    expect(c.getSnapshot().index).toBe(0)
    expect(c.getSnapshot().stepElapsedMs).toBe(0)
    c.dispose()
  })

  it('catches up across several steps after a long gap without skipping events', () => {
    const { c, ev, adv } = setup([{ sec: 2 }, { sec: 2 }, { sec: 2 }])
    c.start()
    adv(5000)
    expect(ev).toEqual(['step0:start', 'step1:advance', 'step2:advance'])
    adv(1000)
    expect(ev.slice(-1)).toEqual(['done'])
    c.dispose()
  })
})
