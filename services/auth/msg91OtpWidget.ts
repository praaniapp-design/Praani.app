import { phoneOtpEnabled } from './phoneOtpFlags'
/**
 * MSG91 OTP Widget — Web SDK (custom UI / exposeMethods).
 * Loads otp-provider.js, then waits until window.sendOtp is exposed.
 * Keeps last send reqId for verify/retry (MSG91 multi-request pages).
 */
/* eslint-env browser */

const SCRIPT_URLS = [
  'https://verify.msg91.com/otp-provider.js',
  'https://verify.phone91.com/otp-provider.js',
]
const SCRIPT_ID = 'msg91-otp-provider'
const METHOD_WAIT_MS = 8000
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
  getWidgetData?: () => unknown
  initSendOTP?: (config: Record<string, unknown>) => void
}

function getWin(): Msg91Window | null {
  if (typeof window === 'undefined') {
    return null
  }
  return window as Msg91Window
}

function envWidgetId(): string {
  return String(process.env.EXPO_PUBLIC_MSG91_WIDGET_ID ?? '').trim()
}

function envTokenAuth(): string {
  return String(process.env.EXPO_PUBLIC_MSG91_WIDGET_TOKEN ?? '').trim()
}

let initPromise: Promise<void> | null = null
/** Last MSG91 request id from sendOtp / retryOtp — pass into verifyOtp. */
let lastReqId: string | null = null

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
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
  throw new Error('OTP send is unavailable. Refresh and try again.')
}

function loadScriptFrom(urls: string[], index = 0): Promise<void> {
  if (!phoneOtpEnabled) {
    return Promise.reject(new Error('Mobile sign-in is off. Use Google.'))
  }
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('MSG91 OTP is only available on web.'))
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

function loadScript(): Promise<void> {
  return loadScriptFrom(SCRIPT_URLS)
}

/** Initialize widget once (exposeMethods = custom UI, no MSG91 popup). */
export function initMsg91OtpWidget(): Promise<void> {
  if (initPromise) {
    return initPromise
  }
  initPromise = (async () => {
    const widgetId = envWidgetId()
    const tokenAuth = envTokenAuth()
    if (!widgetId || !tokenAuth) {
      throw new Error('MSG91 widget is not configured.')
    }
    await loadScript()
    const w = getWin()
    if (typeof w?.initSendOTP !== 'function') {
      throw new Error('OTP provider failed to initialize.')
    }
    if (typeof w.sendOtp !== 'function') {
      w.initSendOTP({
        widgetId,
        tokenAuth,
        exposeMethods: true,
        success: () => {
          /* per-call verifyOtp callbacks only — avoid duplicate events */
        },
        failure: () => {
          /* per-call callbacks only */
        },
      })
    }
    await waitForSendOtp()
  })().catch((err) => {
    initPromise = null
    throw err
  })
  return initPromise
}

export function isMsg91OtpConfigured(): boolean {
  return Boolean(envWidgetId() && envTokenAuth())
}

/** Indian 10-digit → MSG91 identifier (country code, no +). */
export function toMsg91MobileIdentifier(phone10: string): string {
  const digits = String(phone10 ?? '').replace(/\D/g, '')
  if (digits.length === 10) {
    return `91${digits}`
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits
  }
  return digits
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
  // Some MSG91 builds return reqId as the message string (hex id, not JWT).
  if (typeof o.message === 'string' && /^[a-f0-9]{20,}$/i.test(o.message.trim())) {
    return o.message.trim()
  }
  return null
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

/** Reject MSG91 payloads that look like failures even if delivered on success callback. */
function assertMsg91Ok(data: unknown, fallback: string): void {
  if (!data || typeof data !== 'object') {
    return
  }
  const o = data as Record<string, unknown>
  const type = String(o.type ?? '').toLowerCase()
  if (type && type !== 'success' && type !== 'ok') {
    throw new Error(msg91ErrorMessage(o) || fallback)
  }
  const message = String(o.message ?? '')
  if (/authenticationfailure|invalid.?otp|otp.?expired|otp.?not.?match/i.test(message)) {
    throw new Error(message || fallback)
  }
}

function callWithCallbacks<T>(
  run: (ok: (data: T) => void, fail: (error: unknown) => void) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    let settled = false
    const timer = setTimeout(() => {
      if (settled) {
        return
      }
      settled = true
      reject(new Error('Could not send the code. Try again.'))
    }, 20000)
    const finish = () => clearTimeout(timer)
    run(
      (data) => {
        if (settled) {
          return
        }
        settled = true
        finish()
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
        finish()
        reject(new Error(msg91ErrorMessage(error)))
      }
    )
  })
}

export async function msg91SendOtp(phone10: string): Promise<unknown> {
  await initMsg91OtpWidget()
  const sendOtp = await waitForSendOtp()
  const identifier = toMsg91MobileIdentifier(phone10)
  const raw = await callWithCallbacks((ok, fail) => sendOtp(identifier, ok, fail))
  const reqId = extractReqId(raw)
  if (reqId) {
    lastReqId = reqId
  }
  return raw
}

/**
 * Resend OTP. Pass null for MSG91 default widget config; '11' for SMS on custom config.
 */
export async function msg91RetryOtp(
  channel: string | null = null,
  reqId?: string
): Promise<unknown> {
  await initMsg91OtpWidget()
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
  const raw = await callWithCallbacks((ok, fail) => w.retryOtp!(channel, ok, fail, id))
  const nextId = extractReqId(raw)
  if (nextId) {
    lastReqId = nextId
  }
  return raw
}

/**
 * Verify 4-digit OTP. Returns widget JWT for server-side verifyAccessToken.
 */
export async function msg91VerifyOtp(
  otp: string,
  reqId?: string
): Promise<{ accessToken: string; raw: unknown }> {
  await initMsg91OtpWidget()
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
}

export function extractAccessToken(data: unknown): string {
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
    nestedMessage?.token,
    nestedData?.accessToken,
    nestedData?.['access-token'],
    nestedData?.access_token,
    nestedData?.token,
    // JWT often returned as message string on success (must look like JWT, not reqId)
    typeof o.message === 'string' && o.message.split('.').length === 3 ? o.message : null,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().split('.').length === 3) {
      return c.trim()
    }
  }
  return ''
}
