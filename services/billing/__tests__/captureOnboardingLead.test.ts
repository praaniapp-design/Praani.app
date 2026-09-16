import { shouldCaptureOnboardingLead } from '../captureOnboardingLead'

describe('shouldCaptureOnboardingLead', () => {
  it('captures only when phoneVerified and mobile is valid', () => {
    expect(shouldCaptureOnboardingLead({ mobile: '9812345678', phoneVerified: true })).toBe(true)
  })

  it('rejects unverified mobile even when valid', () => {
    expect(shouldCaptureOnboardingLead({ mobile: '9812345678' })).toBe(false)
    expect(shouldCaptureOnboardingLead({ mobile: '9812345678', phoneVerified: false })).toBe(false)
  })

  it('rejects name-only and invalid mobile', () => {
    expect(shouldCaptureOnboardingLead({ fullName: 'Ada', phoneVerified: true })).toBe(false)
    expect(shouldCaptureOnboardingLead({ fullName: '', mobile: '', phoneVerified: true })).toBe(
      false
    )
    expect(shouldCaptureOnboardingLead({ fullName: 'A', mobile: '123', phoneVerified: true })).toBe(
      false
    )
  })
})
