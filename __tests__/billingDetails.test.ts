import { isValidBillingCity } from '../services/billing/billingDetails'
import { isIndianStateOrUt } from '../constants/IndianStates'

describe('billing details', () => {
  test('accepts ordinary Indian city names', () => {
    expect(isValidBillingCity('Chennai')).toBe(true)
    expect(isValidBillingCity('New Delhi')).toBe(true)
    expect(isValidBillingCity('a')).toBe(false)
    expect(isValidBillingCity('123')).toBe(false)
  })

  test('state must be an official name from the dropdown', () => {
    expect(isIndianStateOrUt('Tamil Nadu')).toBe(true)
    expect(isIndianStateOrUt('TN')).toBe(false)
  })
})
