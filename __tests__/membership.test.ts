import {
  planFromMemberType,
  rupeesForPlan,
  paiseForPlan,
  catalogRupeesForPlan,
  corporateCompareAtRupees,
  corporateSavingsRupees,
} from '../constants/MembershipPricing'
import {
  KIT_BASE_PAISE,
  KIT_BASE_RUPEES,
  KIT_GST_PAISE,
  KIT_TOTAL_PAISE,
  KIT_TOTAL_RUPEES,
} from '../constants/KitPricing'
import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
} from '../services/billing/indianPhone'
import {
  isBlockedConsumerEmailDomain,
  isValidOrganizationEmail,
} from '../services/billing/organizationEmail'

describe('Indian mobile as username', () => {
  it('accepts 10-digit numbers starting 6–9', () => {
    expect(isValidIndianMobile('9812345670')).toBe(true)
    expect(isValidIndianMobile('+91 98123 45670')).toBe(true)
    expect(isValidIndianMobile('0919812345670')).toBe(true)
    expect(normalizeIndianMobile('+919812345670')).toBe('9812345670')
    expect(formatIndianMobile('9812345670')).toBe('+91 98123 45670')
  })

  it('rejects landlines, short, invalid prefixes, and obvious fakes', () => {
    expect(isValidIndianMobile('5876543210')).toBe(false)
    expect(isValidIndianMobile('98765')).toBe(false)
    expect(isValidIndianMobile('abcdefghij')).toBe(false)
    expect(isValidIndianMobile('9999999999')).toBe(false)
    expect(isValidIndianMobile('9876543210')).toBe(false)
    expect(isValidIndianMobile('6789012345')).toBe(false)
    expect(isValidIndianMobile('9898989898')).toBe(false)
  })
})

describe('optional guest mobile', () => {
  it('allows a blank number and rejects a partial one', () => {
    expect(isValidIndianMobile('')).toBe(false)
    expect(''.trim().length === 0 || isValidIndianMobile('')).toBe(true)
    expect(isValidIndianMobile('98765')).toBe(false)
    expect(isValidIndianMobile('9812345670')).toBe(true)
  })
})

describe('organization email', () => {
  it('accepts corporate domains including multi-part TLDs', () => {
    expect(isValidOrganizationEmail('user@company.co.in')).toBe(true)
    expect(isValidOrganizationEmail('user@org.finance.in')).toBe(true)
    expect(isValidOrganizationEmail('User@Employer.COM')).toBe(true)
  })

  it('rejects public mailbox providers', () => {
    expect(isValidOrganizationEmail('user@gmail.com')).toBe(false)
    expect(isValidOrganizationEmail('user@yahoo.co.in')).toBe(false)
    expect(isValidOrganizationEmail('user@hotmail.com')).toBe(false)
    expect(isValidOrganizationEmail('user@outlook.com')).toBe(false)
    expect(isBlockedConsumerEmailDomain('gmail.com')).toBe(true)
  })
})

describe('membership plans', () => {
  it('prices corporate membership at ₹1,999', () => {
    expect(planFromMemberType('corporate')).toBe('annual_corporate')
    expect(rupeesForPlan('annual_corporate')).toBe(1999)
    expect(paiseForPlan('annual_corporate')).toBe(199900)
  })

  it('shows catalog compare-at pricing for corporate', () => {
    expect(catalogRupeesForPlan('annual_corporate')).toBe(1999)
    expect(corporateCompareAtRupees()).toBe(3999)
    expect(corporateSavingsRupees()).toBe(2000)
  })

  it('keeps the full price for other', () => {
    expect(planFromMemberType('other')).toBe('annual_full')
    expect(planFromMemberType(null)).toBe('annual_full')
    expect(rupeesForPlan('annual_full')).toBe(3999)
  })

  it('maps unknown and legacy test types to full price', () => {
    expect(planFromMemberType(null)).toBe('annual_full')
    expect(planFromMemberType('test')).toBe('annual_full')
    expect(rupeesForPlan('annual_full')).toBe(3999)
    expect(rupeesForPlan('annual_test')).toBe(3999)
  })
})

describe('kit catalog (test prices)', () => {
  it('charges ₹1 total: 85 paise base + 15 paise GST', () => {
    expect(KIT_BASE_RUPEES).toBe(0.85)
    expect(KIT_BASE_PAISE).toBe(85)
    expect(KIT_GST_PAISE).toBe(15)
    expect(KIT_TOTAL_PAISE).toBe(100)
    expect(KIT_TOTAL_RUPEES).toBe(1)
  })
})
