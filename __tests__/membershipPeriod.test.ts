import {
  formatMembershipValidUntil,
  purchaseTerm,
  resolveMembershipValidUntil,
} from '../services/billing/membershipPeriod'

describe('membershipPeriod', () => {
  it('runs 12 months from the day of payment', () => {
    expect(purchaseTerm(new Date('2026-12-23T06:00:00Z')).label).toBe('23 Dec 2027')
  })

  it('shows the end date stored on the payment', () => {
    const end = resolveMembershipValidUntil('2027-04-15T08:00:00.000Z')
    expect(formatMembershipValidUntil(end!)).toBe('15 Apr 2027')
  })

  it('missing or broken period_end is not an open-ended membership', () => {
    expect(resolveMembershipValidUntil(null)).toBeNull()
    expect(resolveMembershipValidUntil('nope')).toBeNull()
  })
})
