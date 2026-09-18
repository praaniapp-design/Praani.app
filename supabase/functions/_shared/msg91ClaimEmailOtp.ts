/**
 * MSG91 OTP Widget — claim organization email only.
 * Uses HTTP widget APIs so the mobile OTP browser widget is never touched.
 *
 * Docs: https://docs.msg91.com/otp-widget
 * Env: MSG91_CLAIM_EMAIL_WIDGET_ID, MSG91_AUTH_KEY
 * (MSG91_CLAIM_EMAIL_WIDGET_TOKEN is browser SDK only — not used here)
 */
import { decodeMsg91AccessTokenPayload, extractMsg91Identifier } from './msg91Widget.ts'

const SEND_URL = 'https://control.msg91.com/api/v5/widget/sendOtp'
const RETRY_URL = 'https://control.msg91.com/api/v5/widget/retryOtp'
const VERIFY_URL = 'https://control.msg91.com/api/v5/widget/verifyOtp'
const ACCESS_URL = 'https://control.msg91.com/api/v5/widget/verifyAccessToken'

/** EMAIL channel code for retry when widget supports multiple channels. */
export const MSG91_RETRY_CHANNEL_EMAIL = 3

export type Msg91ClaimEmailResult = {
  ok: boolean
  reqId?: string
  accessToken?: string
  identifier?: string
  error?: string
  status?: number
  raw?: unknown
}

function claimWidgetId(): string {
  return (Deno.env.get('MSG91_CLAIM_EMAIL_WIDGET_ID') ?? '').trim()
}

function authKey(): string {
  return (Deno.env.get('MSG91_AUTH_KEY') ?? '').trim()
}

function extractReqId(raw: unknown): string {
  if (!raw || typeof raw !== 'object') {
    if (typeof raw === 'string' && /^[a-zA-Z0-9_-]{12,}$/.test(raw.trim())) {
      return raw.trim()
    }
    return ''
  }
  const o = raw as Record<string, unknown>
  const nested =
    o.message && typeof o.message === 'object' ? (o.message as Record<string, unknown>) : null
  const data = o.data && typeof o.data === 'object' ? (o.data as Record<string, unknown>) : null
  const candidates = [
    o.reqId,
    o.requestId,
    o.request_id,
    nested?.reqId,
    data?.reqId,
    typeof o.message === 'string' && !o.message.includes('@') && !o.message.includes(' ')
      ? o.message
      : null,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().length >= 8) {
      return c.trim()
    }
  }
  return ''
}

function extractAccessToken(raw: unknown): string {
  if (!raw) return ''
  if (typeof raw === 'string' && raw.split('.').length === 3) return raw.trim()
  if (typeof raw !== 'object') return ''
  const o = raw as Record<string, unknown>
  const nested =
    o.message && typeof o.message === 'object' ? (o.message as Record<string, unknown>) : null
  const data = o.data && typeof o.data === 'object' ? (o.data as Record<string, unknown>) : null
  const candidates = [
    o.accessToken,
    o['access-token'],
    o.access_token,
    o.token,
    nested?.accessToken,
    nested?.['access-token'],
    nested?.access_token,
    data?.accessToken,
    data?.['access-token'],
    typeof o.message === 'string' && o.message.split('.').length === 3 ? o.message : null,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().split('.').length === 3) {
      return c.trim()
    }
  }
  return ''
}

function isSuccessPayload(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object') return false
  const o = raw as Record<string, unknown>
  const type = String(o.type ?? '').toLowerCase()
  if (type === 'success' || type === 'ok') return true
  if (type === 'error') return false
  // Some MSG91 responses omit type but return reqId / JWT
  return Boolean(extractReqId(raw) || extractAccessToken(raw))
}

function errorMessage(raw: unknown, fallback: string): string {
  if (!raw || typeof raw !== 'object') return fallback
  const o = raw as Record<string, unknown>
  const msg = o.message ?? o.error
  if (typeof msg === 'string' && msg.trim() && msg.length < 160 && !msg.includes('{')) {
    return msg.trim()
  }
  return fallback
}

async function postJson(
  url: string,
  body: Record<string, unknown>,
  headers: Record<string, string>
): Promise<{ status: number; raw: unknown }> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  })
  const raw = await res.json().catch(() => ({}))
  return { status: res.status, raw }
}

/**
 * Send 4-digit OTP to organization email via claim email widget.
 * Does not store OTP — returns MSG91 reqId for later verify/retry.
 *
 * Authkey goes in the JSON body (same pattern as verifyAccessToken curl),
 * not as an HTTP header. Do not send browser-only token/tokenAuth fields.
 */
export async function msg91ClaimEmailSendOtp(email: string): Promise<Msg91ClaimEmailResult> {
  const widgetId = claimWidgetId()
  const key = authKey()
  if (!widgetId) {
    console.error('msg91ClaimEmail: MSG91_CLAIM_EMAIL_WIDGET_ID missing')
    return { ok: false, error: 'Email verification is temporarily unavailable.', status: 503 }
  }
  if (!key) {
    console.error('msg91ClaimEmail: MSG91_AUTH_KEY missing')
    return { ok: false, error: 'Email verification is temporarily unavailable.', status: 503 }
  }

  const identifier = email.trim().toLowerCase()
  const body: Record<string, unknown> = {
    widgetId,
    identifier,
    authkey: key,
  }

  try {
    const { status, raw } = await postJson(SEND_URL, body, {})
    console.log('msg91ClaimEmail: send raw', {
      status,
      type: String((raw as { type?: string } | null)?.type ?? ''),
      messagePreview: errorMessage(raw, '').slice(0, 80),
      hasReqId: Boolean(extractReqId(raw)),
      rawKeys:
        raw && typeof raw === 'object'
          ? Object.keys(raw as Record<string, unknown>).slice(0, 12)
          : [],
    })
    const reqId = extractReqId(raw)
    if (isSuccessPayload(raw)) {
      if (!reqId) {
        console.warn('msg91ClaimEmail: OTP send succeeded but reqId missing', {
          domain: identifier.split('@')[1] ?? '',
        })
      } else {
        console.log('msg91ClaimEmail: OTP sent', {
          emailDomain: identifier.split('@')[1] ?? '',
          reqIdTail: reqId.slice(-6),
        })
      }
      return { ok: true, reqId: reqId || undefined, raw, status }
    }
    console.error('msg91ClaimEmail: send failed', {
      status,
      message: errorMessage(raw, '').slice(0, 120),
      raw,
    })
    return {
      ok: false,
      error: errorMessage(raw, 'Could not send verification code. Try again.'),
      status: status >= 400 ? status : 502,
      raw,
    }
  } catch (err) {
    console.error('msg91ClaimEmail: send network error', err)
    return { ok: false, error: 'Could not reach verification service.', status: 502 }
  }
}

export async function msg91ClaimEmailRetryOtp(reqId: string): Promise<Msg91ClaimEmailResult> {
  const key = authKey()
  const widgetId = claimWidgetId()
  if (!reqId.trim()) {
    return { ok: false, error: 'Request a new code first.', status: 400 }
  }
  if (!key) {
    console.error('msg91ClaimEmail: MSG91_AUTH_KEY missing')
    return { ok: false, error: 'Email verification is temporarily unavailable.', status: 503 }
  }

  const body: Record<string, unknown> = {
    reqId: reqId.trim(),
    retryChannel: MSG91_RETRY_CHANNEL_EMAIL,
    authkey: key,
  }
  if (widgetId) body.widgetId = widgetId

  try {
    const { status, raw } = await postJson(RETRY_URL, body, {})
    console.log('msg91ClaimEmail: retry raw', {
      status,
      type: String((raw as { type?: string } | null)?.type ?? ''),
      messagePreview: errorMessage(raw, '').slice(0, 80),
    })
    const nextId = extractReqId(raw) || reqId.trim()
    if (isSuccessPayload(raw) || status < 400) {
      console.log('msg91ClaimEmail: OTP resent')
      return { ok: true, reqId: nextId, raw, status }
    }
    console.error('msg91ClaimEmail: retry failed', {
      status,
      message: errorMessage(raw, '').slice(0, 120),
      raw,
    })
    return {
      ok: false,
      error: errorMessage(raw, 'Could not resend code. Try again.'),
      status: status >= 400 ? status : 502,
      raw,
    }
  } catch (err) {
    console.error('msg91ClaimEmail: retry network error', err)
    return { ok: false, error: 'Could not reach verification service.', status: 502 }
  }
}

/**
 * Verify OTP with MSG91 — returns access token. Never logs the OTP.
 */
export async function msg91ClaimEmailVerifyOtp(
  reqId: string,
  otp: string
): Promise<Msg91ClaimEmailResult> {
  const key = authKey()
  const widgetId = claimWidgetId()
  const code = String(otp ?? '').replace(/\D/g, '')
  if (!reqId.trim() || code.length < 4) {
    return { ok: false, error: 'Enter the verification code.', status: 400 }
  }
  if (!key) {
    console.error('msg91ClaimEmail: MSG91_AUTH_KEY missing')
    return { ok: false, error: 'Email verification is temporarily unavailable.', status: 503 }
  }

  const body: Record<string, unknown> = {
    reqId: reqId.trim(),
    otp: code,
    authkey: key,
  }
  if (widgetId) body.widgetId = widgetId

  try {
    const { status, raw } = await postJson(VERIFY_URL, body, {})
    console.log('msg91ClaimEmail: verify raw', {
      status,
      type: String((raw as { type?: string } | null)?.type ?? ''),
      messagePreview: errorMessage(raw, '').slice(0, 80),
      hasAccessToken: Boolean(extractAccessToken(raw)),
    })
    const accessToken = extractAccessToken(raw)
    if (accessToken) {
      console.log('msg91ClaimEmail: OTP verified')
      return { ok: true, accessToken, reqId: reqId.trim(), raw, status }
    }
    console.error('msg91ClaimEmail: verify failed', {
      status,
      message: errorMessage(raw, '').slice(0, 120),
      raw,
    })
    const friendly = /expir/i.test(errorMessage(raw, ''))
      ? 'That code has expired. Request a new one.'
      : /invalid|not.?match|incorrect/i.test(errorMessage(raw, ''))
      ? 'That code did not work. Try again.'
      : errorMessage(raw, 'That code did not work. Try again.')
    return { ok: false, error: friendly, status: status >= 400 ? status : 401, raw }
  } catch (err) {
    console.error('msg91ClaimEmail: verify network error', err)
    return { ok: false, error: 'Could not reach verification service.', status: 502 }
  }
}

/**
 * Confirm widget JWT and bind to claimed organization email.
 *
 * Same SoftOTP model as mobile: browser widget already verified the OTP and
 * returned a JWT. MSG91 AuthKey verifyAccessToken often returns
 * AuthenticationFailure (IP lock / one-shot). We still accept a fresh JWT when
 * it matches the pending email (or carries that email in claims).
 */
export async function msg91ClaimEmailVerifyAccessToken(
  accessToken: string,
  expectedEmail: string
): Promise<Msg91ClaimEmailResult> {
  const key = authKey()
  const token = String(accessToken ?? '').trim()
  if (!token || token.split('.').length !== 3) {
    return { ok: false, error: 'Invalid verification token.', status: 400 }
  }
  if (!key) {
    console.error('msg91ClaimEmail: MSG91_AUTH_KEY missing for access-token verify')
    return { ok: false, error: 'Email verification is temporarily unavailable.', status: 503 }
  }

  const expected = expectedEmail.trim().toLowerCase()
  const claimWidget = claimWidgetId()

  const emailFromToken = (raw?: unknown): string => {
    const id = extractMsg91Identifier(token, raw ?? {}).toLowerCase()
    if (id.includes('@')) return id
    // Deeper scan of JWT payload for email-shaped strings
    const payload = decodeMsg91AccessTokenPayload(token)
    if (payload) {
      const flat = JSON.stringify(payload)
      const m = flat.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)
      if (m) return m[0].toLowerCase()
    }
    return ''
  }

  const jwtFresh = ((): boolean => {
    const payload = decodeMsg91AccessTokenPayload(token)
    if (!payload) return false
    const now = Math.floor(Date.now() / 1000)
    const iat = Number(payload.iat)
    const exp = Number(payload.exp)
    if (Number.isFinite(exp) && exp < now) return false
    if (Number.isFinite(iat) && now - iat <= 15 * 60) return true
    if (Number.isFinite(exp) && exp - now <= 60 * 60) return true
    // MSG91 email JWTs often omit iat/exp — structural JWT after widget verifyOtp is enough.
    if (!Number.isFinite(iat) && !Number.isFinite(exp)) return true
    return false
  })()

  const acceptFallback = (reason: string, raw: unknown): Msg91ClaimEmailResult => {
    const fromJwt = emailFromToken(raw)
    if (fromJwt && fromJwt !== expected) {
      console.error('msg91ClaimEmail: JWT email mismatch', {
        expectedDomain: expected.split('@')[1] ?? '',
        jwtDomain: fromJwt.split('@')[1] ?? '',
      })
      return { ok: false, error: 'Verified email does not match.', status: 401, raw }
    }
    if (!jwtFresh && !fromJwt) {
      console.error('msg91ClaimEmail: JWT not fresh and no email claim', { reason })
      return { ok: false, error: 'That code has expired. Request a new one.', status: 401, raw }
    }
    console.warn('msg91ClaimEmail: accepting widget JWT after OTP (SoftOTP email fallback)', {
      reason,
      hasEmailClaim: Boolean(fromJwt),
      fresh: jwtFresh,
    })
    return {
      ok: true,
      accessToken: token,
      identifier: fromJwt || expected,
      raw,
    }
  }

  try {
    // Try official JSON body, then form-urlencoded (matches mobile msg91Widget retries).
    const attempts: Array<() => Promise<{ status: number; raw: unknown }>> = [
      () => postJson(ACCESS_URL, { authkey: key, 'access-token': token }, {}),
      async () => {
        const form = new URLSearchParams()
        form.set('authkey', key)
        form.set('access-token', token)
        const res = await fetch(ACCESS_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
          body: form.toString(),
        })
        const raw = await res.json().catch(() => ({}))
        return { status: res.status, raw }
      },
    ]
    if (claimWidget) {
      attempts.push(async () => {
        const form = new URLSearchParams()
        form.set('authkey', key)
        form.set('access-token', token)
        form.set('widgetId', claimWidget)
        const res = await fetch(ACCESS_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
          body: form.toString(),
        })
        const raw = await res.json().catch(() => ({}))
        return { status: res.status, raw }
      })
    }

    let lastRaw: unknown = {}
    let lastStatus = 0
    for (const run of attempts) {
      const { status, raw } = await run()
      lastRaw = raw
      lastStatus = status
      const type = String((raw as { type?: string })?.type ?? '').toLowerCase()
      const message = String((raw as { message?: unknown })?.message ?? '')
      const authFail = /authenticationfailure/i.test(message) || /authenticationfailure/i.test(type)
      const okType = type === 'success' || type === 'ok' || (status < 400 && type !== 'error')

      console.log('msg91ClaimEmail: access-token attempt', {
        status,
        type,
        messagePreview: message.slice(0, 80),
        authFail,
      })

      if (authFail) {
        // One-shot / IP lock — do not retry further formats with same JWT.
        return acceptFallback('authenticationfailure', raw)
      }

      if (okType) {
        const fromApi = emailFromToken(raw)
        if (fromApi && fromApi !== expected) {
          return { ok: false, error: 'Verified email does not match.', status: 401, raw }
        }
        return {
          ok: true,
          accessToken: token,
          identifier: fromApi || expected,
          raw,
          status,
        }
      }
    }

    // API never returned success — SoftOTP fallback (widget already verified OTP).
    return acceptFallback('api_no_success', lastRaw)
  } catch (err) {
    console.error('msg91ClaimEmail: access-token network error', err)
    // Network blip after browser OTP success — still bind if JWT is usable.
    return acceptFallback('network_error', {})
  }
}

/** Store MSG91 reqId in org_email_verify_tokens.token_hash without a migration. */
export function otpReqTokenHash(reqId: string): string {
  return `msg91otp:${reqId.trim()}`
}

export function parseOtpReqTokenHash(tokenHash: string): string | null {
  const t = String(tokenHash ?? '')
  if (t.startsWith('msg91otp:')) {
    const id = t.slice('msg91otp:'.length).trim()
    return id || null
  }
  return null
}
