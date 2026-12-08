/**
 * TEMPORARY ₹2 test plan. Delete this file when the test plan is removed.
 */
import {
  MEMBERSHIP_PERIOD_MS,
  TEST_PLAN_ID,
  TEST_PLAN_PAISE,
  TEST_PLAN_PERIOD_MS,
  applyPaidMemberType,
  membershipPeriodEnd,
  planCapture,
} from '../supabase/functions/_shared/capture'

describe('test plan (₹2)', () => {
  const now = new Date('2026-12-09T10:00:00.000Z')

  it('is 200 paise and a 1-day period', () => {
    expect(TEST_PLAN_ID).toBe('annual_test')
    expect(TEST_PLAN_PAISE).toBe(200)
    expect(TEST_PLAN_PERIOD_MS).toBe(24 * 60 * 60 * 1000)
  })

  it('grants 1 day for the test plan and leaves real plans alone', () => {
    expect(membershipPeriodEnd(now, TEST_PLAN_ID)).toBe('2026-12-10T10:00:00.000Z')
    expect(membershipPeriodEnd(now, 'annual_full')).toBe(
      new Date(now.getTime() + MEMBERSHIP_PERIOD_MS).toISOString()
    )
    expect(membershipPeriodEnd(now, 'annual_corporate')).toBe('2027-03-31T18:29:59.999Z')
  })

  it('planCapture uses the 1-day period for a created test order', () => {
    const d = planCapture({
      existing: { id: '1', status: 'created', period_end: null, plan: TEST_PLAN_ID },
      activeOther: null,
      now,
      membershipPlan: TEST_PLAN_ID,
    })
    expect(d).toEqual({ kind: 'capture', periodEnd: '2026-12-10T10:00:00.000Z' })
  })

  it('does not touch member_type for the test plan, but still does for real plans', async () => {
    const update = jest.fn(() => ({ eq: jest.fn(async () => ({ error: null })) }))
    const admin = { from: jest.fn(() => ({ update })) }
    await applyPaidMemberType(admin as never, 'u1', TEST_PLAN_ID, now)
    expect(update).not.toHaveBeenCalled()
    await applyPaidMemberType(admin as never, 'u1', 'annual_corporate', now)
    expect(update).toHaveBeenCalledTimes(1)
  })
})
