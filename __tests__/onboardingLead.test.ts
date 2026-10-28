import { followupFields } from '../supabase/functions/_shared/leadFields'
import { parseAttribution } from '../services/billing/attribution'
import { FOLLOWUP_CONSENT_TEXT, touchLeadDaily } from '../services/billing/captureOnboardingLead'

jest.mock('../services/billing/supabase', () => ({ getSupabase: () => null }))
jest.mock('../services/billing/runBillingSync', () => ({
  ensureKitAuthSession: async () => undefined,
}))
jest.mock('../services/billing/installId', () => ({
  getOrCreateInstallId: async () => 'install-12345678',
}))

const NOW = '2026-10-28T12:00:00.000Z'

describe('lead follow-up fields', () => {
  it('stamps consent only when explicitly opted in', () => {
    expect(followupFields({}, NOW, true).followup_consent).toBeUndefined()
    expect(
      followupFields({ followupConsent: true, consentVersion: 'v9' }, NOW, true)
    ).toMatchObject({
      followup_consent: true,
      followup_consent_at: NOW,
      followup_consent_version: 'v9',
    })
    expect(followupFields({ followupConsent: false }, NOW, false)).toMatchObject({
      followup_consent: false,
      followup_consent_at: NOW,
    })
  })
  it('keeps first-touch attribution and cleans input', () => {
    const f = followupFields(
      { utm: { source: 'poster', medium: 'qr', campaign: 'x'.repeat(500) }, email: ' A@B.co ' },
      NOW,
      true
    )
    expect(f).toMatchObject({
      utm_source: 'poster',
      utm_medium: 'qr',
      email: 'a@b.co',
      last_active_at: NOW,
    })
    expect(String(f.utm_campaign).length).toBe(120)
    expect(followupFields({ utm: { source: 'later' } }, NOW, false).utm_source).toBeUndefined()
    expect(followupFields({ email: 'not-an-email' }, NOW, true).email).toBeUndefined()
  })
  it('rejects oversized or non-object answers', () => {
    expect(followupFields({ answers: ['a'] }, NOW, true).onboarding_answers).toBeUndefined()
    expect(
      followupFields({ answers: { big: 'x'.repeat(3000) } }, NOW, true).onboarding_answers
    ).toBeUndefined()
    expect(followupFields({ answers: { entry: 'direct' } }, NOW, true).onboarding_answers).toEqual({
      entry: 'direct',
    })
  })
})

describe('first-touch attribution', () => {
  it('reads utm, ref fallback, referrer host and path', () => {
    expect(
      parseAttribution(
        '?utm_source=poster&utm_medium=qr&utm_campaign=oct',
        'https://www.google.com/x',
        '/',
        1
      )
    ).toEqual({
      utm: { source: 'poster', medium: 'qr', campaign: 'oct' },
      referrer: 'www.google.com',
      landingPath: '/',
      at: 1,
    })
    expect(parseAttribution('ref=whatsapp', '', '/membership').utm.source).toBe('whatsapp')
    expect(parseAttribution('', 'not a url', '').referrer).toBeUndefined()
  })
})

describe('daily last-active touch', () => {
  const mem: Record<string, string> = {}
  ;(global as unknown as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => (k in mem ? mem[k] : null),
    setItem: (k: string, v: string) => void (mem[k] = v),
  }
  it('only for a valid mobile, once per day', () => {
    expect(touchLeadDaily(null)).toBe(false)
    expect(touchLeadDaily('123')).toBe(false)
    expect(touchLeadDaily('9483716205', '2026-10-28')).toBe(true)
    expect(touchLeadDaily('9483716205', '2026-10-28')).toBe(false)
    expect(touchLeadDaily('9483716205', '2026-10-29')).toBe(true)
  })
})

describe('consent copy', () => {
  it('is plain, optional and names nobody', () => {
    expect(FOLLOWUP_CONSENT_TEXT).toMatch(/stop any time/)
    expect(FOLLOWUP_CONSENT_TEXT).not.toMatch(/bank|reimburs|founder|employer/i)
  })
})
