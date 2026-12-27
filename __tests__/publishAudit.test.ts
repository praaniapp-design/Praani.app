/** Locks for the December 2026 publish audit: honest price terms, privacy controls, Today plan, calendar. */
import fs from 'fs'
import path from 'path'
import { membershipTerms } from '../components/membership/MembershipValueStack'
import { PROMO_COPY } from '../hooks/useEarbudsPromo'
import { helpfulResets, soFar, todayPlan, type PlanInput } from '../moment/next/logic/todayPlan'
import { DEFAULT_SHIFT } from '../moment/next/state/nextStore'
import { dayKey, type ResetEntry, type ResetOutcome } from '../moment/state/resetStore'
import { purchaseTerm } from '../services/billing/membershipPeriod'
import { isLocalDataKey } from '../services/data/deleteLocalData'
import { buildRemindersIcs } from '../services/notifications/calendarFile'
import { pushUserState } from '../services/sync/userStateSync'
import { membershipPeriodEnd } from '../supabase/functions/_shared/capture'
import { isPublicEntryPath } from '../utils/publicEntry'

const mockGetSupabase = jest.fn()
jest.mock('../services/billing/supabase', () => ({ getSupabase: () => mockGetSupabase() }))
jest.mock('../services/billing/billingConfig', () => ({
  ...jest.requireActual('../services/billing/billingConfig'),
  isBillingConfigured: () => true,
}))
const mockConsent = { on: true }
jest.mock('../services/privacy/consent', () => ({
  ...jest.requireActual('../services/privacy/consent'),
  hasConsent: () => mockConsent.on,
}))

describe('price terms shown before paying', () => {
  const dec = new Date('2026-12-22T06:00:00Z')
  it('shows the same end date the server grants, 12 months from payment', () => {
    expect(purchaseTerm(dec).end.toISOString()).toBe(membershipPeriodEnd(dec))
    expect(membershipTerms(dec).join(' ')).toMatch(/12 months from payment.*22 Dec 2027/)
  })
  it('states the length in promos', () => {
    expect(PROMO_COPY.priceLine).toBe('₹1,999 for 12 months')
  })
})

describe('privacy controls do what they say', () => {
  it('uploads nothing once the sync consent is withdrawn', async () => {
    mockConsent.on = false
    await pushUserState(jest.fn() as never, (() => ({})) as never)
    expect(mockGetSupabase).not.toHaveBeenCalled()
    mockConsent.on = true
    mockGetSupabase.mockReturnValue(null)
    await pushUserState(jest.fn() as never, (() => ({})) as never)
    expect(mockGetSupabase).toHaveBeenCalled()
  })
  it('clears check-ins, sleep and thoughts, and keeps consent and an open order', () => {
    for (const k of ['checkins', 'sleep', 'parked', 'selfchecks', 'bookends']) {
      expect(isLocalDataKey(`praani.next.${k}.v1`)).toBe(true)
    }
    expect(isLocalDataKey('praani.consent.v1')).toBe(false)
    expect(isLocalDataKey('praani.checkout.idempotency.x')).toBe(false)
  })
})

describe('public links', () => {
  it('open without the welcome screen', () => {
    for (const p of [
      '/help',
      '/help/',
      '/r/just-need-a-reset',
      '/legal/terms',
      '/refund',
      '/trust',
    ]) {
      expect(isPublicEntryPath(p)).toBe(true)
    }
    for (const p of ['/', '', null, '/membership', '/profile', '/r/', '/helpx']) {
      expect(isPublicEntryPath(p)).toBe(false)
    }
  })
})

const at = (y: number, m: number, d: number, h: number) => new Date(y, m - 1, d, h)
const entry = (id: string, when: Date, outcome?: ResetOutcome, sec = 60): ResetEntry => ({
  id,
  day: dayKey(when),
  at: when.getTime(),
  outcome,
  sec,
})

describe('Your day', () => {
  const base = (over: Partial<PlanInput> = {}): PlanInput => ({
    now: at(2026, 12, 22, 14),
    shift: DEFAULT_SHIFT,
    log: [],
    bookends: [],
    checkins: [],
    activity: [],
    pick: { id: 'pick', title: 'The pick' },
    playable: (id) => `Title ${id}`,
    ...over,
  })
  it('starts with nothing ticked and uses the current suggestion', () => {
    const p = todayPlan(base())
    expect(p.map((x) => x.id)).toEqual(['start', 'reset', 'close'])
    expect(p.some((x) => x.done)).toBe(false)
    expect(p[1].trackId).toBe('pick')
  })
  it('prefers a reset that really helped, unless it is locked', () => {
    const log = [1, 2, 3].map((n) =>
      entry('a', at(2026, 12, 10 + n, 12), n === 3 ? 'same' : 'better')
    )
    expect(todayPlan(base({ log }))[1]).toMatchObject({
      trackId: 'a',
      sub: 'Helped you 2 of 3 times',
      done: false,
    })
    expect(todayPlan(base({ log, playable: () => null }))[1].trackId).toBe('pick')
  })
  it('ticks only what was done in this work day', () => {
    const p = todayPlan(
      base({
        log: [entry('a', at(2026, 12, 22, 11))],
        bookends: [{ kind: 'start', day: '2026-12-22', at: at(2026, 12, 22, 9).getTime() }],
      })
    )
    expect(p.map((x) => x.done)).toEqual([true, true, false])
  })
  it('keeps a night shift in one day across midnight', () => {
    const shift = { start: 22 * 60, end: 6 * 60, set: true }
    const p = todayPlan(
      base({
        now: at(2026, 12, 23, 3),
        shift,
        log: [entry('a', at(2026, 12, 22, 23))],
        bookends: [{ kind: 'start', day: '2026-12-22', at: at(2026, 12, 22, 22).getTime() }],
      })
    )
    expect(p.map((x) => x.done)).toEqual([true, true, false])
  })
  it('drops work steps at the weekend', () => {
    expect(todayPlan(base({ now: at(2026, 12, 26, 11) })).map((x) => x.id)).toEqual([
      'checkin',
      'reset',
      'sleep',
    ])
  })
})

describe('So far', () => {
  it('needs two real "better" answers before naming a reset', () => {
    expect(helpfulResets([entry('a', at(2026, 12, 1, 9), 'better')])).toEqual([])
  })
  it('counts a reset written to both logs once', () => {
    const t = at(2026, 12, 22, 11)
    const r = soFar(
      [entry('a', t, 'better', 120)],
      [
        { completedAt: new Date(t.getTime() + 3000).toISOString(), durationMinutes: 2 },
        { completedAt: at(2026, 12, 21, 8).toISOString(), durationMinutes: 10 },
      ],
      2,
      () => 60
    )
    expect(r).toMatchObject({ minutes: 12, sessions: 2, days: 2, better: 1, rated: 1 })
  })
})

describe('reminders calendar file', () => {
  const list = [
    { id: 'r1', momentId: 'mid-afternoon', minutes: 15 * 60 + 30, on: true },
    { id: 'r2', momentId: 'wind-down', minutes: 21 * 60, on: false },
  ]
  it('holds only the reminders that are on, on weekdays, from the next one due', () => {
    // Friday 4 pm: 3:30 has passed, so the first alert is Monday.
    const ics = buildRemindersIcs(list, { weekdaysOnly: true }, at(2026, 12, 25, 16))
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(ics).toContain('DTSTART:20261228T153000\r\n')
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR')
    expect(ics).toContain('BEGIN:VALARM')
    for (const line of ics.split('\r\n')) expect(line.length).toBeLessThanOrEqual(75)
  })
  it('runs every day when chosen', () => {
    const ics = buildRemindersIcs(list, { weekdaysOnly: false }, at(2026, 12, 25, 9))
    expect(ics).toContain('DTSTART:20261225T153000')
    expect(ics).toContain('RRULE:FREQ=DAILY')
  })
})

describe('screen-reader state on web', () => {
  it('every literal accessibilityState is mirrored with aria-*, which react-native-web needs', () => {
    const root = path.join(__dirname, '..')
    const missing: string[] = []
    const walk = (dir: string) => {
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, f.name)
        if (f.isDirectory()) walk(p)
        else if (p.endsWith('.tsx')) {
          const src = fs.readFileSync(p, 'utf8')
          const n = (src.match(/accessibilityState=\{\{(?!\s*disabled)/g) ?? []).length
          const a = (src.match(/aria-(checked|pressed|selected|expanded|busy)=/g) ?? []).length
          if (a < n) missing.push(path.relative(root, p))
        }
      }
    }
    for (const d of ['components', 'screens', 'moment']) walk(path.join(root, d))
    expect(missing).toEqual([])
  })
})
