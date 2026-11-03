import { phoneOtpEnabled } from './phoneOtpFlags'
/**
 * MSG91 OTP Widget — Welcome Kit claim organization EMAIL only.
 *
 * Matches MSG91 custom-UI snippet:
 *   widgetId + tokenAuth + exposeMethods: true + captchaRenderId
 *
 * Does NOT import or modify the mobile OTP module. Restores the mobile
 * widget on window after claim ops so onboarding/login SMS keeps working.
 */
/* eslint-env browser */

const SCRIPT_URLS = [
  'https://verify.msg91.com/otp-provider.js',
  'https://verify.phone91.com/otp-provider.js',
]
const SCRIPT_ID = 'msg91-otp-provider'
const CLAIM_CAPTCHA_ID = 'praani-claim-email-captcha'
const METHOD_WAIT_MS = 10000
const METHOD_POLL_MS = 50

type Msg91Window = Window & {
  sendOtp?: (
    identifier: string,
    success?: (data: unknown) => void,
    failure?: (error: unknown) => void
  ) => void
  retryOtp?: (
    channel: string | null,
    success?: (data: unknown) => void,
    failure?: (error: unknown) => void,
    reqId?: string
  ) => void
  verifyOtp?: (
    otp: string | number,
    success?: (data: unknown) => void,
    failure?: (error: unknown) => void,
    reqId?: string
  ) => void
  initSendOTP?: (config: Record<string, unknown>) => void
  isCaptchaVerified?: () => boolean
  getWidgetData?: () => unknown
}

function getWin(): Msg91Window | null {
  if (typeof window === 'undefined') {
    return null
  }
  return window as Msg91Window
}

function claimWidgetId(): string {
  return String(process.env.EXPO_PUBLIC_MSG91_CLAIM_EMAIL_WIDGET_ID ?? '').trim()
}

function claimTokenAuth(): string {
  return String(process.env.EXPO_PUBLIC_MSG91_CLAIM_EMAIL_WIDGET_TOKEN ?? '').trim()
}

function mobileWidgetId(): string {
  return String(process.env.EXPO_PUBLIC_MSG91_WIDGET_ID ?? '').trim()
}

function mobileTokenAuth(): string {
  return String(process.env.EXPO_PUBLIC_MSG91_WIDGET_TOKEN ?? '').trim()
}

let lastReqId: string | null = null
let claimWidgetReady = false

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * MSG91 custom UI requires captchaRenderId when exposeMethods is true.
 * Even with captcha disabled in the dashboard, the SDK expects a valid
 * mount node id — missing it yields "Invalid Captcha Token".
 */
function ensureCaptchaMount(): HTMLElement {
  if (typeof document === 'undefined') {
    throw new Error('Email OTP is only available on web.')
  }
  // Prefer the claim-screen host (nativeID); fall back to a body mount.
  let el = document.getElementById(CLAIM_CAPTCHA_ID)
  if (!el) {
    el = document.querySelector(`[id="${CLAIM_CAPTCHA_ID}"]`) as HTMLElement | null
  }
  if (!el) {
    // RN Web sometimes uses nativeID without syncing id= yet — match by attribute.
    el = document.querySelector(`[nativeid="${CLAIM_CAPTCHA_ID}"]`) as HTMLElement | null
    if (el && !el.id) {
      el.id = CLAIM_CAPTCHA_ID
    }
  }
  if (!el) {
    el = document.createElement('div')
    el.id = CLAIM_CAPTCHA_ID
    el.setAttribute('data-praani', 'claim-email-captcha')
    el.style.minHeight = '0'
    el.style.width = '100%'
    document.body.appendChild(el)
  }
  return el
}

async function waitForSendOtp(
  timeoutMs = METHOD_WAIT_MS
): Promise<NonNullable<Msg91Window['sendOtp']>> {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const fn = getWin()?.sendOtp
    if (typeof fn === 'function') {
      return fn
    }
    await sleep(METHOD_POLL_MS)
  }
  throw new Error('Email OTP send is unavailable. Refresh and try again.')
}

function loadScriptFrom(urls: string[], index = 0): Promise<void> {
  if (!phoneOtpEnabled) {
    return Promise.reject(new Error('Mobile sign-in is off. Use Google.'))
  }
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('Email OTP is only available on web.'))
  }
  if (index >= urls.length) {
    return Promise.reject(new Error('Failed to load OTP provider.'))
  }

  const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
  if (existing) {
    if (typeof getWin()?.initSendOTP === 'function') {
      return Promise.resolve()
    }
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => {
          existing.remove()
          loadScriptFrom(urls, index + 1).then(resolve, reject)
        },
        { once: true }
      )
    })
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = urls[index]
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      loadScriptFrom(urls, index + 1).then(resolve, reject)
    }
    document.head.appendChild(script)
  })
}

function initClaimConfig(): void {
  const w = getWin()
  if (typeof w?.initSendOTP !== 'function') {
    throw new Error('OTP provider failed to initialize.')
  }
  const widgetId = claimWidgetId()
  const tokenAuth = claimTokenAuth()
  ensureCaptchaMount()
  // Exact shape from MSG91 "Web SDK for custom UI" docs.
  w.initSendOTP({
    widgetId,
    tokenAuth,
    exposeMethods: true,
    captchaRenderId: CLAIM_CAPTCHA_ID,
    success: () => {
      /* per-call verifyOtp callbacks only */
    },
    failure: () => {
      /* per-call callbacks only */
    },
  })
  claimWidgetReady = true
}

function initMobileConfig(): void {
  const w = getWin()
  const widgetId = mobileWidgetId()
  const tokenAuth = mobileTokenAuth()
  if (!widgetId || !tokenAuth || typeof w?.initSendOTP !== 'function') {
    return
  }
  w.initSendOTP({
    widgetId,
    tokenAuth,
    exposeMethods: true,
    success: () => {
      /* per-call callbacks only */
    },
    failure: () => {
      /* per-call callbacks only */
    },
  })
  claimWidgetReady = false
}

/** Point window MSG91 methods at the claim EMAIL widget. */
async function initClaimEmailWidget(): Promise<void> {
  const widgetId = claimWidgetId()
  const tokenAuth = claimTokenAuth()
  if (!widgetId || !tokenAuth) {
    throw new Error('Claim email OTP is not configured.')
  }
  await loadScriptFrom(SCRIPT_URLS)
  initClaimConfig()
  await waitForSendOtp()
  // Give MSG91 a beat to bind captcha mount after init.
  await sleep(150)
}

/**
 * Restore mobile SMS widget on window after claim email ops.
 * Does not import the mobile module — only re-inits with mobile env vars.
 */
function restoreMobileWidget(): void {
  try {
    initMobileConfig()
  } catch {
    // non-fatal — mobile panel will re-init on next use if needed
  }
}

export function isClaimEmailOtpConfigured(): boolean {
  return Boolean(claimWidgetId() && claimTokenAuth())
}

/** DOM id for optional captcha host — claim screen may also render this. */
export function claimEmailCaptchaRenderId(): string {
  return CLAIM_CAPTCHA_ID
}

function extractReqId(data: unknown): string | null {
  if (!data || typeof data !== 'object') {
    return null
  }
  const o = data as Record<string, unknown>
  const candidates = [
    o.reqId,
    o.requestId,
    o.request_id,
    o.message && typeof o.message === 'object'
      ? (o.message as Record<string, unknown>).reqId
      : null,
    o.data && typeof o.data === 'object' ? (o.data as Record<string, unknown>).reqId : null,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) {
      return c.trim()
    }
  }
  if (typeof o.message === 'string' && /^[a-f0-9]{20,}$/i.test(o.message.trim())) {
    return o.message.trim()
  }
  return null
}

function extractAccessToken(data: unknown): string {
  if (!data) {
    return ''
  }
  if (typeof data === 'string' && data.split('.').length === 3) {
    return data.trim()
  }
  if (typeof data !== 'object') {
    return ''
  }
  const o = data as Record<string, unknown>
  const nestedMessage =
    o.message && typeof o.message === 'object' ? (o.message as Record<string, unknown>) : null
  const nestedData =
    o.data && typeof o.data === 'object' ? (o.data as Record<string, unknown>) : null
  const candidates = [
    o.accessToken,
    o['access-token'],
    o.access_token,
    o.token,
    nestedMessage?.accessToken,
    nestedMessage?.['access-token'],
    nestedMessage?.access_token,
    nestedData?.accessToken,
    nestedData?.['access-token'],
    typeof o.message === 'string' && o.message.split('.').length === 3 ? o.message : null,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().split('.').length === 3) {
      return c.trim()
    }
  }
  return ''
}

function msg91ErrorMessage(error: unknown): string {
  if (typeof error === 'string' && error.trim()) {
    return error.trim()
  }
  if (error && typeof error === 'object') {
    const o = error as Record<string, unknown>
    const msg = o.message ?? o.type ?? o.error
    if (typeof msg === 'string' && msg.trim()) {
      return msg.trim()
    }
  }
  return 'OTP request failed.'
}

function toUserFacingMsg91Error(error: unknown): string {
  const raw = msg91ErrorMessage(error)
  if (/invalid\s*captcha/i.test(raw)) {
    return (
      'Captcha check failed. In MSG91 → this email widget, turn Captcha Validation OFF ' +
      'and save, then hard-refresh. If captcha stays ON, complete the captcha box first.'
    )
  }
  if (/authenticationfailure/i.test(raw)) {
    return 'Email verification could not authenticate. Check the claim email widget token and try again.'
  }
  return raw
}

function assertMsg91Ok(data: unknown, fallback: string): void {
  if (!data || typeof data !== 'object') {
    return
  }
  const o = data as Record<string, unknown>
  const type = String(o.type ?? '').toLowerCase()
  if (type && type !== 'success' && type !== 'ok') {
    throw new Error(toUserFacingMsg91Error(o) || fallback)
  }
  const message = String(o.message ?? '')
  if (
    /authenticationfailure|invalid.?otp|otp.?expired|otp.?not.?match|invalid\s*captcha/i.test(
      message
    )
  ) {
    throw new Error(toUserFacingMsg91Error(o) || fallback)
  }
}

function callWithCallbacks<T>(
  run: (ok: (data: T) => void, fail: (error: unknown) => void) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    let settled = false
    run(
      (data) => {
        if (settled) {
          return
        }
        settled = true
        try {
          assertMsg91Ok(data, 'OTP request failed.')
          resolve(data)
        } catch (e) {
          reject(e instanceof Error ? e : new Error(String(e)))
        }
      },
      (error) => {
        if (settled) {
          return
        }
        settled = true
        reject(new Error(toUserFacingMsg91Error(error)))
      }
    )
  })
}

/** Send 4-digit OTP to organization email via claim email widget. */
export async function claimEmailSendOtp(email: string): Promise<unknown> {
  try {
    await initClaimEmailWidget()
    const sendOtp = await waitForSendOtp()
    const identifier = email.trim().toLowerCase()
    const raw = await callWithCallbacks((ok, fail) => sendOtp(identifier, ok, fail))
    const reqId = extractReqId(raw)
    if (reqId) {
      lastReqId = reqId
    }
    return raw
  } catch (e) {
    // Keep claim widget mounted so captcha (if any) stays usable for retry.
    claimWidgetReady = true
    throw e
  }
  // Do not restore mobile here — user still needs verifyOtp on this screen.
}

/** Resend claim email OTP. Channel '3' = Email per MSG91 custom config. */
export async function claimEmailRetryOtp(reqId?: string): Promise<unknown> {
  if (!claimWidgetReady) {
    await initClaimEmailWidget()
  }
  const w = getWin()
  const start = Date.now()
  while (Date.now() - start < METHOD_WAIT_MS) {
    if (typeof w?.retryOtp === 'function') {
      break
    }
    await sleep(METHOD_POLL_MS)
  }
  if (typeof w?.retryOtp !== 'function') {
    throw new Error('OTP resend is unavailable.')
  }
  const id = reqId || lastReqId || undefined
  // Email channel code for custom widget configs; null also works when email-only.
  try {
    const raw = await callWithCallbacks((ok, fail) => w.retryOtp!('3', ok, fail, id))
    const nextId = extractReqId(raw)
    if (nextId) {
      lastReqId = nextId
    }
    return raw
  } catch {
    // Some email-only widgets expect null channel (default config).
    const raw = await callWithCallbacks((ok, fail) => w.retryOtp!(null, ok, fail, id))
    const nextId = extractReqId(raw)
    if (nextId) {
      lastReqId = nextId
    }
    return raw
  }
}

/**
 * Verify 4-digit email OTP. Returns widget JWT for server bind.
 * Never auto-called — claim UI must wait for Verify click.
 */
export async function claimEmailVerifyOtp(
  otp: string,
  reqId?: string
): Promise<{ accessToken: string; raw: unknown }> {
  try {
    if (!claimWidgetReady) {
      await initClaimEmailWidget()
    }
    const w = getWin()
    const start = Date.now()
    while (Date.now() - start < METHOD_WAIT_MS) {
      if (typeof w?.verifyOtp === 'function') {
        break
      }
      await sleep(METHOD_POLL_MS)
    }
    if (typeof w?.verifyOtp !== 'function') {
      throw new Error('OTP verify is unavailable.')
    }
    const id = reqId || lastReqId || undefined
    const raw = await callWithCallbacks<unknown>((ok, fail) => w.verifyOtp!(otp, ok, fail, id))
    assertMsg91Ok(raw, 'That OTP did not work. Try again.')
    const accessToken = extractAccessToken(raw)
    if (!accessToken) {
      throw new Error('Verification succeeded but no access token was returned.')
    }
    return { accessToken, raw }
  } finally {
    restoreMobileWidget()
  }
}

/** Call when leaving the claim screen so mobile OTP widget is restored. */
export function releaseClaimEmailWidget(): void {
  restoreMobileWidget()
  lastReqId = null
}
