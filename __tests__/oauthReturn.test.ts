/**
 * @jest-environment jsdom
 */
import {
  __resetOAuthReturnForTests,
  captureOAuthCallback,
  getOAuthReturnState,
  parseOAuthCallback,
  urlWithoutOAuthParams,
  waitForOAuthSession,
} from '../services/auth/oauthReturn'

const google = { user: { id: 'u1', is_anonymous: false, app_metadata: { provider: 'google' } } }
const guest = { user: { id: 'g1', is_anonymous: true, app_metadata: { provider: 'anonymous' } } }

function fakeClock() {
  let t = 0
  return {
    now: () => t,
    sleep: async (ms: number) => {
      t += ms
    },
  }
}

function fakeSupabase(opts: {
  sessions: Array<unknown>
  setSession?: jest.Mock
  exchange?: jest.Mock
}) {
  const getSession = jest.fn(async () => ({
    data: { session: opts.sessions.length > 1 ? opts.sessions.shift() : opts.sessions[0] },
  }))
  return {
    auth: {
      getSession,
      setSession:
        opts.setSession ??
        jest.fn(async () => ({ data: { session: null }, error: { message: 'network' } })),
      exchangeCodeForSession:
        opts.exchange ??
        jest.fn(async () => ({ data: { session: null }, error: { message: 'network' } })),
      signInAnonymously: jest.fn(),
    },
  } as any
}

beforeEach(() => {
  __resetOAuthReturnForTests()
  window.history.replaceState({}, '', '/membership')
})

describe('parseOAuthCallback', () => {
  it('reads implicit tokens from the hash, PKCE code from the query, and errors', () => {
    expect(
      parseOAuthCallback(
        'https://praani.app/membership#access_token=a&refresh_token=r&token_type=bearer'
      )
    ).toEqual({ kind: 'implicit', accessToken: 'a', refreshToken: 'r' })
    expect(parseOAuthCallback('https://praani.app/membership?code=abc')).toEqual({
      kind: 'pkce',
      code: 'abc',
    })
    expect(
      parseOAuthCallback('https://praani.app/#error=server_error&error_description=Bad+thing')
    ).toEqual({ kind: 'error', description: 'Bad thing' })
    expect(parseOAuthCallback('https://praani.app/membership')).toBeNull()
    expect(parseOAuthCallback('https://praani.app/membership?plan=corporate')).toBeNull()
  })

  it('strips only OAuth params from the address', () => {
    expect(
      urlWithoutOAuthParams(
        'https://praani.app/membership?x=1#access_token=a&refresh_token=r&type=x'
      )
    ).toBe('/membership?x=1')
    expect(urlWithoutOAuthParams('https://praani.app/membership?code=1&checkout=success')).toBe(
      '/membership?checkout=success'
    )
  })
})

describe('waitForOAuthSession', () => {
  it('keeps waiting past 400ms and retries with the captured tokens (slow network)', async () => {
    const clock = fakeClock()
    const setSession = jest
      .fn()
      .mockResolvedValueOnce({ data: { session: null }, error: { message: 'Failed to fetch' } })
      .mockResolvedValueOnce({ data: { session: google }, error: null })
    const supabase = fakeSupabase({ sessions: [null], setSession })
    captureOAuthCallback('https://praani.app/membership#access_token=a&refresh_token=r')
    expect(getOAuthReturnState().status).toBe('pending')
    const session = await waitForOAuthSession(supabase, clock)
    expect(session).toBe(google)
    expect(setSession).toHaveBeenCalledWith({ access_token: 'a', refresh_token: 'r' })
    expect(supabase.auth.signInAnonymously).not.toHaveBeenCalled()
    expect(getOAuthReturnState().status).toBe('done')
  })

  it('does not accept an old guest session as the Google result', async () => {
    const clock = fakeClock()
    const supabase = fakeSupabase({ sessions: [guest, guest, google] })
    captureOAuthCallback('https://praani.app/membership#access_token=a&refresh_token=r')
    const session = await waitForOAuthSession(supabase, clock)
    expect(session).toBe(google)
    expect(supabase.auth.signInAnonymously).not.toHaveBeenCalled()
  })

  it('gives up after seconds (not a fraction of a second) and reports failure for a retry', async () => {
    const clock = fakeClock()
    const supabase = fakeSupabase({ sessions: [null] })
    captureOAuthCallback('https://praani.app/membership#access_token=a&refresh_token=r')
    const session = await waitForOAuthSession(supabase, { ...clock, timeoutMs: 15000 })
    expect(session).toBeNull()
    expect(clock.now()).toBeGreaterThanOrEqual(5000)
    expect(getOAuthReturnState().status).toBe('failed')
    expect(supabase.auth.signInAnonymously).not.toHaveBeenCalled()
    // Tokens are not left in the address bar.
    expect(window.location.hash).toBe('')
  })

  it('stops early when the PKCE verifier is missing', async () => {
    const clock = fakeClock()
    const exchange = jest.fn(async () => ({
      data: { session: null },
      error: { message: 'invalid request: both auth code and code verifier should be non-empty' },
    }))
    const supabase = fakeSupabase({ sessions: [null], exchange })
    captureOAuthCallback('https://praani.app/membership?code=abc')
    expect(await waitForOAuthSession(supabase, clock)).toBeNull()
    expect(exchange).toHaveBeenCalledTimes(1)
    expect(getOAuthReturnState().status).toBe('failed')
  })

  it('resolves immediately with no callback', async () => {
    const supabase = fakeSupabase({ sessions: [null] })
    expect(await waitForOAuthSession(supabase)).toBeNull()
    expect(supabase.auth.getSession).not.toHaveBeenCalled()
  })
})
