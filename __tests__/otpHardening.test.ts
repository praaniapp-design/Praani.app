import { verifyOtpThenSignIn } from '../services/billing/memberAuth'
import {
  memoryTake,
  otpRules,
  takeRateLimit,
  tooManyMessage,
} from '../supabase/functions/_shared/rateLimit'

type Call = { action: string; accessToken?: string; installId?: string }

function fakeSupabase(responses: Record<string, unknown>) {
  const calls: Call[] = []
  const supabase = {
    functions: {
      invoke: async (_name: string, { body }: { body: Call }) => {
        calls.push(body)
        const r = responses[body.action]
        if (r instanceof Error) return { data: { error: r.message }, error: r }
        return { data: r, error: null }
      },
    },
    auth: {
      setSession: async () => ({ error: null }),
      getSession: async () => ({ data: { session: { access_token: 'x' } } }),
    },
  }
  return { supabase: supabase as never, calls }
}

describe('verifyOtpThenSignIn', () => {
  const fields = { phone: '9483716205', accessToken: 'jwt-once', installId: 'install-12345678' }

  it('new user: server verify with install id, no login, no reuse of the code', async () => {
    const { supabase, calls } = fakeSupabase({ 'verify-otp-token': { ok: true, exists: false } })
    const r = await verifyOtpThenSignIn(supabase, fields)
    expect(r).toEqual({ exists: false, profile: null })
    expect(calls).toHaveLength(1)
    expect(calls[0]).toMatchObject({ action: 'verify-otp-token', installId: 'install-12345678' })
  })

  it('member: login uses the attestation (empty token), never the used code', async () => {
    const { supabase, calls } = fakeSupabase({
      'verify-otp-token': { ok: true, exists: true },
      'otp-login': {
        ok: true,
        username: '9483716205',
        fullName: 'A',
        access_token: 'a',
        refresh_token: 'b',
      },
    })
    const r = await verifyOtpThenSignIn(supabase, fields)
    expect(r.exists).toBe(true)
    expect(calls.map((c) => c.action)).toEqual(['verify-otp-token', 'otp-login'])
    expect(calls[1].accessToken).toBe('')
    expect(calls[1].installId).toBe('install-12345678')
  })

  it('server rejection stops the flow with a clear error (client "code OK" is not trusted)', async () => {
    const { supabase, calls } = fakeSupabase({
      'verify-otp-token': new Error('Edge Function returned a non-2xx status code'),
    })
    await expect(verifyOtpThenSignIn(supabase, fields)).rejects.toThrow(
      /could not confirm that code/i
    )
    expect(calls).toHaveLength(1)
  })

  it('passes the friendly rate-limit message through', async () => {
    const { supabase } = fakeSupabase({
      'verify-otp-token': new Error('Too many tries. Try again in 7 min.'),
    })
    await expect(verifyOtpThenSignIn(supabase, fields)).rejects.toThrow('Try again in 7 min')
  })
})

describe('durable rate limits', () => {
  it('rules: per phone 5/10 min and 10/day, per network, per install', () => {
    const r = otpRules('otp', '9483716205', '1.2.3.4', 'inst-1')
    expect(r).toEqual([
      { key: 'otp:phone:9483716205', window: 600, max: 5 },
      { key: 'otp:phone-day:9483716205', window: 86400, max: 10 },
      { key: 'otp:ip:1.2.3.4', window: 600, max: 150 },
      { key: 'otp:install:inst-1', window: 600, max: 5 },
    ])
    expect(otpRules('otp', '9483716205', 'unknown', '').map((x) => x.key)).toHaveLength(2)
  })

  it('memory fallback blocks the 6th try and says when to retry', () => {
    const rules = [{ key: 'k-test', window: 600, max: 5 }]
    const t0 = 1_000_000
    for (let i = 0; i < 5; i++) expect(memoryTake(rules, t0 + i)).toBe(0)
    const wait = memoryTake(rules, t0 + 10)
    expect(wait).toBeGreaterThan(590)
    expect(memoryTake(rules, t0 + 600_001)).toBe(0)
  })

  it('uses the database answer and falls back to memory on error', async () => {
    const ok = { rpc: async () => ({ data: 420, error: null }) }
    expect(await takeRateLimit(ok, [{ key: 'a', window: 600, max: 5 }])).toBe(420)
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
    const broken = { rpc: async () => ({ data: null, error: { message: 'down' } }) }
    expect(await takeRateLimit(broken, [{ key: 'b', window: 600, max: 5 }])).toBe(0)
    spy.mockRestore()
  })

  it('friendly messages', () => {
    expect(tooManyMessage(30)).toBe('Too many tries. Try again in a minute.')
    expect(tooManyMessage(420)).toBe('Too many tries. Try again in 7 min.')
    expect(tooManyMessage(80000)).toMatch(/today/)
  })
})
