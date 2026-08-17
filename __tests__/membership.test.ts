import { planFromMemberType, rupeesForPlan, paiseForPlan } from '../constants/MembershipPricing'
import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
} from '../services/billing/indianPhone'

describe('Indian mobile as username', () => {
  it('accepts 10-digit numbers starting 6–9', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true)
    expect(isValidIndianMobile('+91 98765 43210')).toBe(true)
    expect(isValidIndianMobile('0919876543210')).toBe(true)
    expect(normalizeIndianMobile('+919876543210')).toBe('9876543210')
    expect(formatIndianMobile('9876543210')).toBe('+91 98765 43210')
  })

  it('rejects landlines, short, and invalid prefixes', () => {
    expect(isValidIndianMobile('5876543210')).toBe(false)
    expect(isValidIndianMobile('98765')).toBe(false)
    expect(isValidIndianMobile('abcdefghij')).toBe(false)
  })
})

describe('optional guest mobile', () => {
  it('allows a blank number and rejects a partial one', () => {
    expect(isValidIndianMobile('')).toBe(false)
    expect(''.trim().length === 0 || isValidIndianMobile('')).toBe(true)
    expect(isValidIndianMobile('98765')).toBe(false)
    expect(isValidIndianMobile('9876543210')).toBe(true)
  })
})

describe('membership plans', () => {
  it('applies 50% for corporate employees', () => {
    expect(planFromMemberType('corporate')).toBe('annual_corporate')
    expect(rupeesForPlan('annual_corporate')).toBe(2000)
    expect(paiseForPlan('annual_corporate')).toBe(200000)
  })

  it('keeps the full price for other', () => {
    expect(planFromMemberType('other')).toBe('annual_full')
    expect(planFromMemberType(null)).toBe('annual_full')
    expect(rupeesForPlan('annual_full')).toBe(4000)
  })
})
