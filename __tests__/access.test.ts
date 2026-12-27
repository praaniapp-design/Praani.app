import {
  FREE_PROGRAM_DAYS,
  canPlayProgramDay,
  canPlayReset,
  entitlementOpen,
  freeResetIds,
  isFreeReset,
  type Entitlement,
} from '../moment/logic/access'
import { RESETS, QUICK_RESET_ID } from '../moment/content/resets'
import { FIRST_PROGRAM_ID, PROGRAMS } from '../moment/content/programs'
import { valueFacts, valueItems } from '../components/membership/MembershipValueStack'

const free: Entitlement = { paywallOn: true, isPro: false, known: true }
const member: Entitlement = { paywallOn: true, isPro: true, known: true }
const unknown: Entitlement = { paywallOn: true, isPro: false, known: false }
const off: Entitlement = { paywallOn: false, isPro: false, known: true }

describe('free vs paid resets', () => {
  it('free set = slot heroes A+B for every block, the weekly hero and the quick reset', () => {
    const ids = freeResetIds()
    expect(ids.size).toBe(12)
    expect(ids.has(QUICK_RESET_ID)).toBe(true)
    expect(ids.has('monday-dread')).toBe(true)
    for (const t of RESETS.filter((r) => r.is_hero || r.hero_b)) {
      expect(ids.has(t.id)).toBe(true)
    }
  })
  it('a free listener can play free resets and not the rest', () => {
    expect(canPlayReset('start-your-day-with-clarity', free)).toBe(true)
    expect(canPlayReset('saying-no-clearly', free)).toBe(false)
    expect(isFreeReset('60-second-reset')).toBe(false)
  })
  it('the reset the picker chose is always playable', () => {
    expect(canPlayReset('saying-no-clearly', free, { picked: true })).toBe(true)
  })
  it('members, paywall-off and unknown entitlement are never locked out', () => {
    for (const e of [member, off, unknown]) {
      expect(entitlementOpen(e)).toBe(true)
      expect(canPlayReset('saying-no-clearly', e)).toBe(true)
      expect(canPlayProgramDay('confidence-at-work-7d', 5, e)).toBe(true)
    }
    expect(entitlementOpen(free)).toBe(false)
  })
})

describe('free vs paid program days', () => {
  it('only days 1-2 of the Work Stress Reset are free', () => {
    expect(FREE_PROGRAM_DAYS).toEqual({ [FIRST_PROGRAM_ID]: 2 })
    expect(canPlayProgramDay(FIRST_PROGRAM_ID, 2, free)).toBe(true)
    expect(canPlayProgramDay(FIRST_PROGRAM_ID, 3, free)).toBe(false)
    for (const p of PROGRAMS.filter((x) => x.id !== FIRST_PROGRAM_ID)) {
      expect(canPlayProgramDay(p.id, 1, free)).toBe(false)
    }
  })
  it('free program days are opened by program context (their cores are library resets)', () => {
    // Days 1-2 are free by program context even when their core is a library reset.
    const wsr = PROGRAMS.find((p) => p.id === FIRST_PROGRAM_ID)!
    expect(wsr.days.slice(0, 2).map((d) => d.core)).toEqual([
      'too-much-to-do',
      'before-the-inbox-opens',
    ])
  })
})

describe('membership value stack matches what is locked', () => {
  it('counts come from the same rules', () => {
    const f = valueFacts()
    expect(f.resets).toBe(RESETS.length)
    expect(f.freeResets).toBe(freeResetIds().size)
    expect(f.paidResets).toBe(RESETS.length - freeResetIds().size)
    expect(f.freeDays).toBe(2)
    const text = JSON.stringify(valueItems())
    expect(text).toContain(`${f.resets} guided resets`)
    expect(text).not.toMatch(/\d+ resets|\d+ program days/i)
    expect(text).not.toMatch(/\d+ (days|resets)|voice/i)
    expect(text).not.toMatch(/one-minute|reimburs|bank/i)
  })
})
