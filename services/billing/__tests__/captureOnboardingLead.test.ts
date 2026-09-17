import { shouldCaptureOnboardingLead } from '../captureOnboardingLead'

describe('shouldCaptureOnboardingLead', () => {
  it('captures verified or unverified valid mobile', () => {
    expect(shouldCaptureOnboardingLead({ mobile: '9812345678', phoneVerified: true })).toBe(true)
    expect(shouldCaptureOnboardingLead({ mobile: '9812345678', phoneVerified: false })).toBe(true)
    expect(shouldCaptureOnboardingLead({ mobile: '9812345678' })).toBe(true)
  })

  it('captures name-only soft leads for follow-up', () => {
    expect(shouldCaptureOnboardingLead({ fullName: 'Ada' })).toBe(true)
    expect(shouldCaptureOnboardingLead({ fullName: 'Ada', mobile: '' })).toBe(true)
  })

  it('captures name + mobile together', () => {
    expect(
      shouldCaptureOnboardingLead({ fullName: 'Ada', mobile: '9812345678', phoneVerified: false })
    ).toBe(true)
  })

  it('rejects empty / invalid contact', () => {
    expect(shouldCaptureOnboardingLead({ fullName: '', mobile: '' })).toBe(false)
    expect(shouldCaptureOnboardingLead({ fullName: 'A', mobile: '123' })).toBe(false)
    expect(shouldCaptureOnboardingLead({})).toBe(false)
  })
})
