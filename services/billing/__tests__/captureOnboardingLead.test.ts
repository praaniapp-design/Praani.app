import { shouldCaptureOnboardingLead } from '../captureOnboardingLead'

describe('shouldCaptureOnboardingLead', () => {
  it('captures valid mobile alone', () => {
    expect(shouldCaptureOnboardingLead({ mobile: '9812345678' })).toBe(true)
  })

  it('captures name alone', () => {
    expect(shouldCaptureOnboardingLead({ fullName: 'Ada' })).toBe(true)
  })

  it('skips empty and invalid mobile without name', () => {
    expect(shouldCaptureOnboardingLead({ fullName: '', mobile: '' })).toBe(false)
    expect(shouldCaptureOnboardingLead({ fullName: 'A', mobile: '123' })).toBe(false)
  })
})
