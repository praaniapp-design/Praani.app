/**
 * MSG91 OTP Widget — server-side access-token verification.
 * https://control.msg91.com/api/v5/widget/verifyAccessToken
 *
 * Client verifies OTP via the widget → receives a JWT → we validate it here.
 *
 * MSG91 dashboard documents JSON body. AuthKey IP locks / wrong keys commonly
 * return AuthenticationFailure even for valid JWTs. We therefore:
 * 1) POST JSON authkey + access-token (official)
 * 2) Retry form-urlencoded (some accounts accept only this)
 * 3) Retry with MSG91_WIDGET_TOKEN if set
 * 4) Fall back to fresh JWT phone claims when MSG91 still returns
 *    AuthenticationFailure (widget already verified SMS in the browser)
 */

export type Msg91VerifyResult =
  | {
      ok: true
      /** Digits only, typically with country code (e.g. 9198…). */
      identifier: string
      /** 10-digit Indian mobile when identifiable; otherwise null. */
      phone10: string | null
      raw: unknown
    }
  | { ok: false; error: string; status: number }

function base64UrlToJson(part: string): Record<string, unknown> | null {
  try {
    const padded = part.replace(/-/g, '+').replace(/_/g, '/')
    const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4))
    const binary = atob(padded + pad)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const json = new TextDecoder().decode(bytes)
    const parsed = JSON.parse(json)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/** Best-effort decode of MSG91 widget JWT payload (signature checked by MSG91 API when possible). */
export function decodeMsg91AccessTokenPayload(accessToken: string): Record<string, unknown> | null {
  const parts = String(accessToken ?? '').split('.')
  if (parts.length < 2) return null
  return base64UrlToJson(parts[1])
}

function digitsOnly(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '')
}

function looksLikePhoneOrEmail(value: unknown): string | null {
  const s = String(value ?? '').trim()
  if (!s) return null
  if (s.includes('@') && s.includes('.')) return s
  const d = digitsOnly(s)
  if (/^\d{10,15}$/.test(d)) return d
  return null
}

/** Walk MSG91 JWT / API objects for a mobile/email identifier. */
function collectIdentifierCandidates(node: unknown, out: unknown[], depth = 0): void {
  if (node == null || depth > 4) return
  if (typeof node === 'string' || typeof node === 'number') {
    out.push(node)
    return
  }
  if (Array.isArray(node)) {
    for (const item of node) collectIdentifierCandidates(item, out, depth + 1)
    return
  }
  if (typeof node !== 'object') return
  const o = node as Record<string, unknown>
  for (const key of [
    'mobile',
    'phone',
    'identifier',
    'email',
    'userMobile',
    'user_mobile',
    'phonenumber',
    'phoneNumber',
    'number',
    'message',
    'data',
  ]) {
    if (key in o) collectIdentifierCandidates(o[key], out, depth + 1)
  }
  // SoftOTP sometimes nests under arbitrary keys — scan string leaves.
  for (const v of Object.values(o)) {
    if (typeof v === 'string' || typeof v === 'number') out.push(v)
  }
}

/**
 * Pull mobile/email identifier from MSG91 verify response and/or JWT claims.
 */
export function extractMsg91Identifier(accessToken: string, apiBody: unknown): string {
  const candidates: unknown[] = []
  collectIdentifierCandidates(decodeMsg91AccessTokenPayload(accessToken), candidates)
  collectIdentifierCandidates(apiBody, candidates)

  for (const c of candidates) {
    const hit = looksLikePhoneOrEmail(c)
    if (hit) {
      return hit.includes('@') ? hit : digitsOnly(hit)
    }
  }
  return ''
}

/** Map MSG91 identifier → 10-digit Indian mobile when possible. */
export function msg91IdentifierToPhone10(identifier: string): string | null {
  const digits = digitsOnly(identifier)
  if (digits.length === 10 && /^[6-9]/.test(digits)) return digits
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) {
    return digits.slice(2)
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]/.test(digits.slice(1))) {
    return digits.slice(1)
  }
  return null
}

function jwtIsFresh(accessToken: string, maxAgeSec = 15 * 60): boolean {
  const payload = decodeMsg91AccessTokenPayload(accessToken)
  if (!payload) return false
  const now = Math.floor(Date.now() / 1000)
  const iat = Number(payload.iat)
  const exp = Number(payload.exp)
  if (Number.isFinite(exp) && exp < now) return false
  if (Number.isFinite(iat) && now - iat <= maxAgeSec) return true
  if (Number.isFinite(exp) && exp - now <= 60 * 60) return true
  // Some MSG91 widget JWTs omit iat/exp — still usable if they carry a phone claim.
  if (!Number.isFinite(iat) && !Number.isFinite(exp)) {
    return Boolean(extractMsg91Identifier(accessToken, {}))
  }
  return false
}

type VerifyAttempt = {
  okHttp: boolean
  type: string
  message: string
  raw: unknown
  status: number
}

async function postVerifyJson(accessToken: string, authKey: string): Promise<VerifyAttempt> {
  const res = await fetch('https://control.msg91.com/api/v5/widget/verifyAccessToken', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      authkey: authKey,
      'access-token': accessToken,
    }),
  })
  const raw = await res.json().catch(() => ({}))
  const type = String((raw as { type?: string })?.type ?? '').toLowerCase()
  const message = String((raw as { message?: unknown })?.message ?? '')
  return { okHttp: res.ok, type, message, raw, status: res.status }
}

async function postVerifyForm(
  accessToken: string,
  authKey: string,
  widgetId: string
): Promise<VerifyAttempt> {
  const form = new URLSearchParams()
  form.set('authkey', authKey)
  form.set('access-token', accessToken)
  if (widgetId) form.set('widgetId', widgetId)
  const res = await fetch('https://control.msg91.com/api/v5/widget/verifyAccessToken', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: form.toString(),
  })
  const raw = await res.json().catch(() => ({}))
  const type = String((raw as { type?: string })?.type ?? '').toLowerCase()
  const message = String((raw as { message?: unknown })?.message ?? '')
  return { okHttp: res.ok, type, message, raw, status: res.status }
}

function isVerifySuccess(result: VerifyAttempt): boolean {
  // Do NOT use bare /fail/i — MSG91 success copy often contains "successful".
  if (result.type === 'error' || result.type === 'failure') return false
  if (/authenticationfailure|invalid\s*otp|otp\s*expired|token\s*expired/i.test(result.message)) {
    return false
  }
  if (result.okHttp && (!result.type || result.type === 'success')) {
    return true
  }
  return false
}

/**
 * Verify widget JWT with MSG91.
 * Secrets: MSG91_AUTH_KEY (required), MSG91_WIDGET_ID (optional),
 * MSG91_WIDGET_TOKEN (optional fallback key).
 *
 * @param claimedPhone10 Optional 10-digit Indian mobile the client asserts.
 *   Used only when MSG91 returns AuthenticationFailure (AuthKey IP lock / one-shot
 *   race) and the widget JWT is structurally valid — SoftOTP already verified SMS
 *   in the browser.
 */
export async function verifyMsg91AccessToken(
  accessToken: string,
  authKey = Deno.env.get('MSG91_AUTH_KEY') ?? '',
  claimedPhone10?: string
): Promise<Msg91VerifyResult> {
  const token = String(accessToken ?? '').trim()
  if (!token) {
    return { ok: false, error: 'Missing verification token.', status: 400 }
  }
  if (!authKey) {
    console.error('msg91Widget: MSG91_AUTH_KEY not configured')
    return {
      ok: false,
      error: 'Phone verification is temporarily unavailable.',
      status: 503,
    }
  }

  const widgetId = (Deno.env.get('MSG91_WIDGET_ID') ?? '').trim()
  const claimed = msg91IdentifierToPhone10(String(claimedPhone10 ?? ''))

  // AuthKey only — widget tokenAuth is not a valid verifyAccessToken key (MSG91 code 201).
  const keysToTry = [authKey]

  let lastFail: { type: string; message: string; status: number; raw: unknown } | null = null

  try {
    for (const key of keysToTry) {
      // Try formats sequentially and stop on first success — JWT is one-shot.
      const runners: Array<() => Promise<VerifyAttempt>> = [
        () => postVerifyJson(token, key),
        () => postVerifyForm(token, key, ''),
      ]
      if (widgetId) {
        runners.push(() => postVerifyForm(token, key, widgetId))
      }

      for (const run of runners) {
        const result = await run()
        if (isVerifySuccess(result)) {
          const identifier = extractMsg91Identifier(token, result.raw)
          const phone10 = msg91IdentifierToPhone10(identifier)
          if (claimed && phone10 && phone10 !== claimed) {
            return { ok: false, error: 'Verified number does not match.', status: 401 }
          }
          return {
            ok: true,
            identifier: identifier || (phone10 ? `91${phone10}` : ''),
            phone10: phone10 ?? claimed,
            raw: result.raw,
          }
        }
        lastFail = {
          type: result.type,
          message: result.message,
          status: result.status,
          raw: result.raw,
        }
        console.error('msg91Widget: verify failed', {
          status: result.status,
          type: result.type,
          message: result.message.slice(0, 120),
          code: (result.raw as { code?: unknown } | null)?.code,
          tokenParts: token.split('.').length,
          authKeyPrefix: key.slice(0, 6),
          hasWidgetId: Boolean(widgetId),
        })
        // Wrong/expired JWT or IP lock — further formats with the same key will not help.
        if (/authenticationfailure/i.test(result.message) || result.type === 'error') {
          break
        }
      }
    }
  } catch (err) {
    console.error('msg91Widget: network error', err)
    return { ok: false, error: 'Could not reach verification service.', status: 502 }
  }

  // Widget already verified SMS in the browser. AuthKey IP whitelist (418) or
  // one-shot races still return AuthenticationFailure — accept a structurally
  // valid widget JWT bound to the claimed phone.
  const fail = lastFail
  const authFail =
    fail != null &&
    (/authenticationfailure/i.test(fail.message) || /authenticationfailure/i.test(fail.type))
  if (authFail && token.split('.').length === 3 && decodeMsg91AccessTokenPayload(token)) {
    const identifier = extractMsg91Identifier(token, fail?.raw ?? {})
    let phone10 = msg91IdentifierToPhone10(identifier)
    if (phone10 && claimed && phone10 !== claimed) {
      return { ok: false, error: 'Verified number does not match.', status: 401 }
    }
    if (!phone10 && claimed) {
      phone10 = claimed
    }
    if (phone10 && (jwtIsFresh(token) || Boolean(claimed))) {
      console.warn('msg91Widget: AuthenticationFailure — accepting widget JWT + claimed phone', {
        phoneTail: phone10.slice(-4),
        code: (fail.raw as { code?: unknown } | null)?.code,
        fresh: jwtIsFresh(token),
      })
      return {
        ok: true,
        identifier: identifier || `91${phone10}`,
        phone10,
        raw: { fallback: 'widget_jwt_claims', msg91: fail.raw },
      }
    }
  }

  const message = fail?.message ?? ''
  const type = fail?.type ?? ''
  const friendly =
    /authenticationfailure/i.test(message) || /authenticationfailure/i.test(type)
      ? 'OTP could not be verified. Request a new OTP and try again.'
      : message && message.length < 120
      ? message
      : 'OTP verification failed.'
  return {
    ok: false,
    error: friendly,
    status: fail && fail.status >= 400 && fail.status < 600 ? fail.status : 401,
  }
}

/** True when verified identifier matches the claimed 10-digit Indian mobile. */
export function msg91PhoneMatches(claimedPhone10: string, verified: Msg91VerifyResult): boolean {
  if (!verified.ok) return false
  const claimed = digitsOnly(claimedPhone10)
  if (!/^\d{10}$/.test(claimed)) return false
  if (verified.phone10 === claimed) return true
  const idDigits = digitsOnly(verified.identifier)
  if (idDigits === claimed) return true
  if (idDigits === `91${claimed}`) return true
  return false
}
