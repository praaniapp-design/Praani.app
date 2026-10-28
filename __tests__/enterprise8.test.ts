import { scorePhq4, scoreWho5 } from '../moment/next/logic/selfCheck'
import { last7, needsHelpLink, weekSummary } from '../moment/next/logic/checkinTrend'
import { monthPillLabel, monthRange, monthTitle } from '../moment/next/logic/recapMonth'
import { progress, startTimer, tick } from '../moment/next/logic/breakTimer'
import { buildBundle, checkInsCsv, isExportableKey } from '../services/data/exportMyData'
import { CONSENT_KEY, hasConsent, loadConsents, setConsent } from '../services/privacy/consent'
import {
  duePushes,
  localClock,
  sanitizeSchedule,
} from '../supabase/functions/_shared/reminderSchedule'
import { buildPushSchedule, DEFAULT_PUSH_PREFS } from '../services/notifications/pushSchedule'
import { NOTICE, NO_EMPLOYER_PROMISE, SECURITY, CONSENTS } from '../moment/next/content/privacy'
import { HEALTH_NOTE } from '../moment/next/components/Safety'

jest.mock('../services/billing/supabase', () => ({ getSupabase: () => null }))

describe('WHO-5', () => {
  it('scores 0..100 and flags low wellbeing honestly', () => {
    expect(scoreWho5([5, 5, 5, 5, 5]).score).toBe(100)
    expect(scoreWho5([5, 5, 5, 5, 5]).band).toBe('good')
    const mid = scoreWho5([2, 2, 2, 3, 3]) // raw 12 -> 48
    expect(mid.score).toBe(48)
    expect(mid.band).toBe('mid')
    expect(mid.seekHelp).toBe(true)
    const low = scoreWho5([1, 1, 1, 1, 3]) // 28
    expect(low.band).toBe('low')
    expect(low.seekHelp).toBe(true)
    expect(scoreWho5([3, 3, 3, 2, 2]).band).toBe('good') // 52
  })
  it('never diagnoses', () => {
    for (const a of [
      [0, 0, 0, 0, 0],
      [3, 3, 3, 3, 3],
      [5, 5, 5, 5, 5],
    ]) {
      const r = scoreWho5(a)
      expect(r.body).toMatch(/not a diagnosis/)
      expect(`${r.title} ${r.body}`).not.toMatch(/depress(ed|ion)|disorder|you have/i)
    }
  })
  it('rejects bad input', () => {
    expect(() => scoreWho5([1, 2])).toThrow()
    expect(() => scoreWho5([6, 0, 0, 0, 0])).toThrow()
  })
})

describe('PHQ-4', () => {
  it('uses published cut-offs and subscale flags', () => {
    expect(scorePhq4([0, 0, 0, 0]).band).toBe('good')
    expect(scorePhq4([1, 1, 0, 1]).band).toBe('mid')
    const flag = scorePhq4([2, 1, 0, 0]) // anxiety subscale 3
    expect(flag.anxiety).toBe(3)
    expect(flag.seekHelp).toBe(true)
    expect(scorePhq4([3, 3, 3, 3]).score).toBe(12)
    expect(scorePhq4([3, 3, 3, 3]).body).toMatch(/Tele-MANAS/)
  })
})

describe('check-in trend', () => {
  const now = new Date(2026, 9, 28, 15)
  it('gives seven days ending today with gaps as null', () => {
    const d = last7(
      [
        { day: '2026-10-28', at: 0, mood: 4, energy: 2 },
        { day: '2026-10-26', at: 0, mood: 1, energy: 1 },
      ],
      now
    )
    expect(d).toHaveLength(7)
    expect(d[6]).toMatchObject({ day: '2026-10-28', value: 3 })
    expect(d[5].value).toBeNull()
    const sum = weekSummary(d)
    expect(sum).toEqual({ avg: 2, logged: 2, lowDays: 1 })
  })
  it('needs 2 points before an average', () => {
    expect(
      weekSummary(last7([{ day: '2026-10-28', at: 0, mood: 4, energy: 4 }], now)).avg
    ).toBeNull()
  })
  it('very low mood opens the helpline link', () => {
    expect(needsHelpLink(1)).toBe(true)
    expect(needsHelpLink(2)).toBe(false)
  })
})

describe('monthly recap', () => {
  it('month to date mid-month, full previous month early on', () => {
    const mid = new Date(2026, 9, 28, 12)
    expect(monthRange(mid)[0]).toBe(new Date(2026, 9, 1).getTime())
    expect(monthTitle(mid)).toMatch(/October/)
    expect(monthPillLabel(mid)).toBe('This month')
    const early = new Date(2026, 10, 1, 10)
    expect(monthRange(early)).toEqual([
      new Date(2026, 9, 1).getTime(),
      new Date(2026, 10, 1).getTime(),
    ])
    expect(monthPillLabel(early)).toBe('Last month')
  })
})

describe('break timer', () => {
  it('counts down and stops at zero', () => {
    let t = startTimer(2)
    t = tick(t)
    expect(progress(t)).toBe(0.5)
    t = tick(tick(t))
    expect(t).toMatchObject({ left: 0, running: false })
  })
})

describe('download my data', () => {
  it('never exports login tokens', () => {
    expect(isExportableKey('sb-dmj-auth-token')).toBe(false)
    expect(isExportableKey('supabase.auth.token')).toBe(false)
    expect(isExportableKey('praani.next.checkins.v1')).toBe(true)
    const b = buildBundle(
      [
        ['praani.next.checkins.v1', '[{"day":"2026-10-28","mood":3,"energy":4}]'],
        ['sb-x-auth-token', 'secret'],
        ['plain', 'text'],
      ],
      null,
      new Date(0)
    )
    expect(Object.keys(b.onThisPhone)).toEqual(['praani.next.checkins.v1', 'plain'])
    expect(b.onThisPhone.plain).toBe('text')
    expect(String(b.onOurServer)).toMatch(/Not signed in/)
    expect(b.note).toMatch(/any employer/)
  })
  it('writes a safe CSV', () => {
    expect(checkInsCsv([{ day: '2026-10-28', mood: 3, energy: 4, note: 'long, "day"' }])).toBe(
      'day,mood_1_to_5,energy_1_to_5,note\n2026-10-28,3,4,"long, ""day"""'
    )
  })
})

describe('consent', () => {
  const mem: Record<string, string> = {}
  ;(global as unknown as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => (k in mem ? mem[k] : null),
    setItem: (k: string, v: string) => void (mem[k] = v),
    removeItem: (k: string) => void delete mem[k],
  }
  beforeEach(() => delete mem[CONSENT_KEY])
  it('defaults, then remembers a withdrawal with a time', () => {
    expect(loadConsents()).toMatchObject({ sync: true, reminders: false, errors: true, at: null })
    setConsent('errors', false, 123)
    expect(hasConsent('errors')).toBe(false)
    expect(loadConsents().at).toBe(123)
  })
})

describe('closed-app reminder schedule', () => {
  // 2026-10-28 is a Wednesday. 13:00 IST = 07:30 UTC.
  const at = (h: number, m: number, d = 28) => Date.UTC(2026, 9, d, h, m) - 330 * 60000
  const sched = sanitizeSchedule({
    reminders: [{ minutes: 780, title: 'Check in', body: 'b', url: '/check-in' }],
    weekdaysOnly: true,
    deskEveryMin: 60,
    workStart: 570,
    workEnd: 1110,
    tzOffsetMin: 330,
  })
  it('reads local IST clock', () => {
    expect(localClock(at(13, 0), 330)).toMatchObject({
      day: '2026-10-28',
      minutes: 780,
      weekday: 3,
    })
  })
  it('fires once inside the window', () => {
    const due = duePushes(sched, at(13, 2))
    expect(due.map((d) => d.key)).toContain('2026-10-28:r:780')
    expect(duePushes(sched, at(13, 2), ['2026-10-28:r:780']).map((d) => d.key)).not.toContain(
      '2026-10-28:r:780'
    )
    expect(duePushes(sched, at(13, 6)).find((d) => d.key.includes(':r:'))).toBeUndefined()
  })
  it('sends desk breaks inside work hours only', () => {
    expect(duePushes(sched, at(10, 30)).some((d) => d.url === '/stretches')).toBe(true)
    expect(duePushes(sched, at(19, 30))).toEqual([])
  })
  it('skips weekends when weekdays only, but still sends the monthly recap', () => {
    expect(duePushes(sched, Date.UTC(2026, 9, 31, 7, 31))).toEqual([]) // Saturday
    const first = duePushes(sched, Date.UTC(2026, 10, 1, 4, 31)) // Sun 1 Nov 10:01 IST
    expect(first.map((d) => d.url)).toEqual(['/recap?span=month'])
  })
  it('sanitises bad input', () => {
    const s = sanitizeSchedule({
      reminders: [{ minutes: 99999, url: 'javascript:alert(1)' }],
      deskEveryMin: 7,
    })
    expect(s.reminders[0].minutes).toBe(600)
    expect(s.reminders[0].url).toBe('/')
    expect(s.deskEveryMin).toBe(0)
  })
  it('builds from phone settings', () => {
    const b = buildPushSchedule(
      [
        { id: 'r1', momentId: 'x', minutes: 600, on: true },
        { id: 'r2', momentId: 'y', minutes: 700, on: false },
      ],
      { weekdaysOnly: true },
      DEFAULT_PUSH_PREFS,
      () => 'Label',
      330
    )
    expect(b.reminders.map((r) => r.minutes)).toEqual([600, 780])
    expect(b.tzOffsetMin).toBe(330)
  })
})

describe('trust copy rules', () => {
  const all = [
    NO_EMPLOYER_PROMISE.title,
    NO_EMPLOYER_PROMISE.body,
    HEALTH_NOTE,
    ...NOTICE.flatMap((n) => [n.h, n.b]),
    ...SECURITY.flatMap((x) => [x.title, x.body]),
    ...CONSENTS.flatMap((c) => [c.title, c.body]),
  ].join(' ')
  it('names no bank, employer or person and avoids banned words', () => {
    expect(all).not.toMatch(
      /\bbank\b|reimburs|linda|medito|founder|\bbala\b|baroda|\bsbi\b|tata|infosys|\bhcl\b|\bibm\b|\bHR\b/i
    )
  })
  it('always points to Tele-MANAS 14416', () => {
    expect(HEALTH_NOTE).toMatch(/14416/)
    expect(all).toMatch(/Nothing is shared with any employer/)
  })
})
