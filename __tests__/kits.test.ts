import { draftWords, harshness, softenEmail } from '../moment/next/logic/workWords'
import { reflect, weekPattern, type CheckIn } from '../moment/next/logic/checkin'
import { nightShiftPlan, sleepSummary, fmtClock } from '../moment/next/logic/sleep'
import { summarise } from '../moment/next/logic/recap'
import { TRUST_POINTS, PAY_FACTS, PROMISE } from '../moment/next/content/trust'

describe('work words', () => {
  it('drafts three replies that include the ask and offer', () => {
    const d = draftWords('no', {
      to: 'manager',
      tone: 'warm',
      what: 'the weekend report.',
      offer: 'review it Monday',
    })
    expect(d).toHaveLength(3)
    d.forEach((t) => expect(t).toContain('the weekend report'))
    expect(d.join(' ')).toContain('review it Monday')
  })
  it('firm tone leads with the firmest draft', () => {
    const w = draftWords('pushback', { to: 'peer', tone: 'warm', what: 'x' })
    const f = draftWords('pushback', { to: 'peer', tone: 'firm', what: 'x' })
    expect(f[0]).toBe(w[2])
  })
  it('softens a harsh email and lowers harshness', () => {
    const raw = "Why haven't you sent the numbers?? I need them ASAP!! This is UNACCEPTABLE"
    const r = softenEmail(raw)
    expect(r.text).not.toMatch(/ASAP|!!|UNACCEPTABLE/)
    expect(r.text).toMatch(/^Hi/)
    expect(r.text).toMatch(/Thanks/)
    expect(harshness(r.text)).toBeLessThan(harshness(raw))
  })
  it('empty input stays empty', () => expect(softenEmail('  ').text).toBe(''))
})

describe('check-in', () => {
  const mk = (iso: string, m: number, e: number): CheckIn => ({
    day: iso,
    at: new Date(iso + 'T10:00:00').getTime(),
    mood: m,
    energy: e,
  })
  it('names no drain day without enough data', () => {
    expect(
      weekPattern([mk('2026-10-26', 1, 1)], new Date('2026-10-30T12:00:00')).drainDay
    ).toBeNull()
  })
  it('names the lowest weekday after 5 check-ins over 3 days', () => {
    const l = [
      mk('2026-10-19', 1, 2),
      mk('2026-10-26', 2, 1),
      mk('2026-10-27', 4, 4),
      mk('2026-10-28', 4, 3),
      mk('2026-10-29', 5, 5),
    ]
    const p = weekPattern(l, new Date('2026-10-30T12:00:00'))
    expect(p.drainDay).toBe('Monday')
    expect(p.bestDay).toBe('Thursday')
  })
  it('reflection is never a diagnosis and heavy answers hand off', () => {
    const heavy = reflect([3, 3, 3, 2, 2, 1])
    expect(heavy.level).toBe('heavy')
    expect(heavy.handoff).toBe(true)
    ;[heavy, reflect([0, 0, 1, 0, 0, 0]), reflect([1, 1, 1, 1, 1, 1])].forEach((r) => {
      expect(r.body).toContain('not a diagnosis')
      expect(r.body.toLowerCase()).not.toMatch(/you have burnout|disorder|depress/)
    })
  })
})

describe('sleep', () => {
  it('plans day sleep after a 7 AM shift end', () => {
    const p = nightShiftPlan(7 * 60, 30)
    expect(p[0].at).toBe('5:00 AM')
    expect(p[3].at).toBe(fmtClock(7 * 60 + 75))
  })
  it('summarises only real nights', () => {
    expect(sleepSummary([])).toBeNull()
    const now = new Date('2026-10-30T08:00:00')
    const s = sleepSummary(
      [
        { day: 'a', at: now.getTime() - 3600e3, hours: 6, quality: 3 },
        { day: 'b', at: now.getTime() - 86400e3, hours: 7, quality: 1 },
      ],
      now
    )
    expect(s).toEqual({ nights: 2, avgHours: 6.5, rested: 1 })
  })
})

describe('recap counts focus, sleep and check-ins', () => {
  it('adds real focus minutes', () => {
    const at = Date.now() - 1000
    const r = summarise(
      {
        resets: [],
        bookends: [],
        parked: [],
        desk: [],
        meetings: [],
        focus: [
          { at, min: 50 },
          { at, min: 25 },
        ],
        sleep: [],
        checkins: [],
      },
      at - 1e6,
      at + 1e6
    )
    expect(r.focusBlocks).toBe(2)
    expect(r.focusMinutes).toBe(75)
    expect(r.empty).toBe(false)
  })
})

describe('trust copy', () => {
  const all = JSON.stringify({ TRUST_POINTS, PAY_FACTS, PROMISE }).toLowerCase()
  it('has no refund promise, fake stats or banned words', () => {
    expect(all).not.toMatch(
      /refund|money back|rated|reviews|users trust|reimburse|\bbank\b|linda|medito|\bhr\b/
    )
  })
  it('states data stays private by default', () => {
    expect(all).toContain('private by default')
    expect(all).toContain('never sell your data')
  })
})
