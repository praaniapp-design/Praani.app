import { AppConfig } from '../constants/AppConfig'
import { LEGAL_DOCUMENTS } from '../data/legal/documents'
import { SECTIONS } from '../screens/PrivacyPromiseScreen'
import { FAQ } from '../screens/SupportScreen'
import { isLocalDataKey } from '../services/data/deleteLocalData'
import { buildDeleteRequestMailto, buildSupportMailto } from '../services/support/supportRequests'

const flat = (x: unknown) => JSON.stringify(x).toLowerCase()

describe('help and support', () => {
  it('uses the configured support address only', () => {
    expect(buildSupportMailto()).toContain(`mailto:${AppConfig.supportEmail}`)
    expect(buildDeleteRequestMailto()).toContain(`mailto:${AppConfig.supportEmail}`)
    expect(flat(FAQ)).not.toMatch(/@|\+91|whatsapp|\d{10}/)
  })
  it('FAQ is plain, non-clinical and has no price or banned words', () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(6)
    expect(flat(FAQ)).not.toMatch(/₹|rs\.|reimburs|bank|lind[a]|medit[o]|meditation|therapy works|cure/)
  })
  it('delete-my-data clears practice keys but keeps sign-in', () => {
    expect(isLocalDataKey('praani.resets.v1')).toBe(true)
    expect(isLocalDataKey('praani_reminders_v1')).toBe(true)
    expect(isLocalDataKey('praani_phone_otp_session')).toBe(false)
    expect(isLocalDataKey('persist:root')).toBe(false)
  })
})

describe('in-app privacy summary matches the policy', () => {
  const policy = flat(LEGAL_DOCUMENTS.privacy)
  const summary = flat(SECTIONS)
  it('both say practice stays private and no ads', () => {
    expect(summary).toMatch(/private|stay/i)
    expect(policy).toMatch(/do not sell your data|third-party ads/i)
    expect(summary).toContain('third-party ads')
    expect(policy).toContain('third-party ads')
  })
  it('both say praani staff with database access can technically see backed-up mood', () => {
    expect(summary).toContain('technically see')
    expect(policy).toContain('technically see')
  })
  it('both say card details are not stored by praani', () => {
    expect(summary).toContain('card details go to the payment provider')
    expect(policy).toContain('do not store your card number')
  })
  it('both list the same backed-up slices', () => {
    for (const w of ['mood check-ins', 'habits', 'journeys', 'yoga', 'practice totals']) {
      expect(summary).toContain(w)
      expect(policy).toContain(w)
    }
  })
  it('both name the work email for the corporate employee plan', () => {
    expect(summary).toContain('corporate employee plan')
    expect(policy).toContain('corporate employee plan')
  })
})
