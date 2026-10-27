import {
  __resetErrorHookForTests,
  errorReportingEnabled,
  handleCaught,
  scrubMessage,
  setErrorSink,
} from '../services/monitoring/errorHook'

describe('error hook', () => {
  beforeEach(() => __resetErrorHookForTests())
  it('can be switched off by config', () => {
    expect(errorReportingEnabled('off')).toBe(false)
    expect(errorReportingEnabled('OFF')).toBe(false)
    expect(errorReportingEnabled(undefined)).toBe(true)
    expect(errorReportingEnabled('on')).toBe(true)
  })
  it('scrubs emails, phone-like numbers, tokens and query strings', () => {
    const m = scrubMessage(
      'Failed for ria.s@acme.com mobile 9876543210 at https://praani.app/x?token=abc123&u=1 key eyJhbGciOiJIUzI1NiJ9abcdef'
    )
    expect(m).not.toMatch(/acme|9876543210|token=|eyJ/)
    expect(m).toContain('[email]')
    expect(m.length).toBeLessThanOrEqual(300)
  })
  it('sends scrubbed text to a plugged-in sink and caps the volume', () => {
    const got: string[] = []
    setErrorSink((m) => got.push(m))
    for (let i = 0; i < 9; i++) handleCaught(new Error(`boom 12345678 ${i}`))
    expect(got).toHaveLength(5)
    expect(got[0]).toContain('[number]')
  })
})
