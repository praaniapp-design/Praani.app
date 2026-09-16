/**
 * MSG91 OTP Widget — server-side access-token verification.
 * https://control.msg91.com/api/v5/widget/verifyAccessToken
 *
 * Client verifies OTP via the widget → receives a JWT → we validate it here
 * with the account AuthKey (never expose AuthKey to the browser).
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
    const json = atob(padded + pad)
    const parsed = JSON.parse(json)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/** Best-effort decode of MSG91 widget JWT payload (signature checked by MSG91 API). */
export function decodeMsg91AccessTokenPayload(accessToken: string): Record<string, unknown> | null {
  const parts = String(accessToken ?? '').split('.')
  if (parts.length < 2) return null
  return base64UrlToJson(parts[1])
}

function digitsOnly(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '')
}

/**
 * Pull mobile/email identifier from MSG91 verify response and/or JWT claims.
 */
export function extractMsg91Identifier(accessToken: string, apiBody: unknown): string {
  const fromJwt = decodeMsg91AccessTokenPayload(accessToken)
  const candidates: unknown[] = [
    fromJwt?.mobile,
    fromJwt?.phone,
    fromJwt?.identifier,
    fromJwt?.email,
    (fromJwt as { data?: { mobile?: unknown } } | null)?.data?.mobile,
  ]

  if (apiBody && typeof apiBody === 'object') {
    const b = apiBody as Record<string, unknown>
    candidates.push(
      b.mobile,
      b.phone,
      b.identifier,
      b.email,
      typeof b.message === 'string' ? b.message : null,
      b.message && typeof b.message === 'object'
        ? (b.message as Record<string, unknown>).mobile
        : null,
      b.message && typeof b.message === 'object'
        ? (b.message as Record<string, unknown>).identifier
        : null,
      b.data && typeof b.data === 'object' ? (b.data as Record<string, unknown>).mobile : null
    )
  }

  for (const c of candidates) {
    const s = String(c ?? '').trim()
    if (!s) continue
    // Prefer phone-looking values; still accept email identifiers.
    if (/^\d{10,15}$/.test(digitsOnly(s)) || s.includes('@')) {
      return /^\d+$/.test(digitsOnly(s)) && !s.includes('@') ? digitsOnly(s) : s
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

/**
 * Verify widget JWT with MSG91. Uses account AuthKey from env `MSG91_AUTH_KEY`.
 *
 * MSG91 documents JSON body. Calling verify twice can invalidate a one-time
 * access-token — never retry after AuthenticationFailure.
 */
export async function verifyMsg91AccessToken(
  accessToken: string,
  authKey = Deno.env.get('MSG91_AUTH_KEY') ?? ''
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

  let res: Response
  try {
    // Exact shape from MSG91 widget Server-Side Integration curl.
    res = await fetch('https://control.msg91.com/api/v5/widget/verifyAccessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        authkey: authKey,
        'access-token': token,
      }),
    })
  } catch (err) {
    console.error('msg91Widget: network error', err)
    return { ok: false, error: 'Could not reach verification service.', status: 502 }
  }

  const raw = await res.json().catch(() => ({}))
  const type = String((raw as { type?: string })?.type ?? '').toLowerCase()
  const message = String((raw as { message?: unknown })?.message ?? '')

  if (!res.ok || (type && type !== 'success')) {
    console.error('msg91Widget: verify failed', {
      status: res.status,
      type,
      message: message.slice(0, 80),
      tokenParts: token.split('.').length,
      authKeyPrefix: authKey.slice(0, 6),
    })
    const friendly =
      /authenticationfailure/i.test(message) || /authenticationfailure/i.test(type)
        ? 'OTP could not be verified. Request a new OTP and try again.'
        : message && message.length < 120
        ? message
        : 'OTP verification failed.'
    return {
      ok: false,
      error: friendly,
      status: res.status >= 400 && res.status < 600 ? res.status : 401,
    }
  }

  const identifier = extractMsg91Identifier(token, raw)
  const phone10 = msg91IdentifierToPhone10(identifier)

  return {
    ok: true,
    identifier,
    phone10,
    raw,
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
