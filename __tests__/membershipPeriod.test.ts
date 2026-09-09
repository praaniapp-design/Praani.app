import {
  formatMembershipValidUntil,
  resolveMembershipValidUntil,
} from '../services/billing/membershipPeriod'
import { corporateFinancialYearEnd } from '../supabase/functions/_shared/capture'

describe('membershipPeriod', () => {
  it('corporate Valid until is Indian FY end even if stored period_end is a rolling year', () => {
    const paidAt = '2026-09-02T10:00:00.000Z'
    const wrongRolling = '2027-09-02T10:00:00.000Z'
    const end = resolveMembershipValidUntil({
      plan: 'annual_corporate',
      periodEnd: wrongRolling,
      paidAt,
    })
    expect(end?.toISOString()).toBe(corporateFinancialYearEnd(new Date(paidAt)))
    expect(formatMembershipValidUntil(end!)).toBe('31 Mar 2027')
  })

  it('corporate respects an earlier stored period_end (duplicate capture)', () => {
    const paidAt = '2026-09-02T10:00:00.000Z'
    const early = '2026-09-02T12:00:00.000Z'
    const end = resolveMembershipValidUntil({
      plan: 'annual_corporate',
      periodEnd: early,
      paidAt,
    })
    expect(end?.toISOString()).toBe(new Date(early).toISOString())
  })

  it('public Valid until is one year from subscription / stored period_end', () => {
    const paidAt = '2026-04-15T08:00:00.000Z'
    const periodEnd = '2027-04-15T08:00:00.000Z'
    const end = resolveMembershipValidUntil({
      plan: 'annual_full',
      periodEnd,
      paidAt,
    })
    expect(end?.toISOString()).toBe(new Date(periodEnd).toISOString())
  })

  it('public falls back to paidAt + 365d when period_end missing', () => {
    const paidAt = '2026-04-15T08:00:00.000Z'
    const end = resolveMembershipValidUntil({
      plan: 'annual_full',
      periodEnd: null,
      paidAt,
    })
    expect(end?.getTime()).toBe(new Date(paidAt).getTime() + 365 * 24 * 60 * 60 * 1000)
  })
})
