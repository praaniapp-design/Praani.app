/* global HTMLElement, HTMLScriptElement, globalThis */
/**
 * Direct Google Identity Services (GIS) helper for web.
 * Loads https://accounts.google.com/gsi/client, generates a cryptographic nonce
 * pair (rawNonce for Supabase signInWithIdToken, SHA-256 hex digest for Google),
 * renders the official Google Sign-In button, and triggers Google One-Tap.
 */

export const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

export type GisCredentialResponse = {
  credential?: string
  select_by?: string
}

export type GisPromptNotification = {
  isNotDisplayed?: () => boolean
  isSkippedMoment?: () => boolean
  isDismissedMoment?: () => boolean
}

export type GisButtonConfiguration = {
  type?: 'standard' | 'icon'
  theme?: 'outline' | 'filled_blue' | 'filled_black'
  size?: 'large' | 'medium' | 'small'
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
  shape?: 'rectangular' | 'pill' | 'circle' | 'square'
  logo_alignment?: 'left' | 'center'
  width?: number | string
}

export type GoogleAccountsId = {
  initialize: (config: {
    client_id: string
    callback: (response: GisCredentialResponse) => void
    nonce?: string
    ux_mode?: 'popup' | 'redirect'
    use_fedcm_for_prompt?: boolean
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
  }) => void
  renderButton: (parent: HTMLElement, options: GisButtonConfiguration) => void
  prompt: (momentListener?: (notification: GisPromptNotification) => void) => void
  cancel: () => void
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId
      }
    }
  }
}

export type NoncePair = {
  rawNonce: string
  hashedNonce: string
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Public Google OAuth Web Client ID for GIS. Returns null when unset. */
export function getGoogleClientId(): string | null {
  const raw =
    typeof process !== 'undefined' && process.env
      ? process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID
      : undefined
  const trimmed = String(raw ?? '').trim()
  return trimmed || null
}

/**
 * Generates a cryptographically random rawNonce and its SHA-256 hex digest.
 * Pass hashedNonce to google.accounts.id.initialize({ nonce: hashedNonce }) and
 * rawNonce to supabase.auth.signInWithIdToken({ provider: 'google', token, nonce: rawNonce }).
 */
export async function generateNoncePair(): Promise<NoncePair> {
  const cryptoApi = globalThis.crypto
  if (!cryptoApi?.getRandomValues || !cryptoApi?.subtle?.digest) {
    throw new Error('Web Crypto is unavailable in this browser.')
  }
  const randomBytes = new Uint8Array(32)
  cryptoApi.getRandomValues(randomBytes)
  const rawNonce = bytesToHex(randomBytes)
  const encoded = new TextEncoder().encode(rawNonce)
  const digest = await cryptoApi.subtle.digest('SHA-256', encoded)
  const hashedNonce = bytesToHex(new Uint8Array(digest))
  return { rawNonce, hashedNonce }
}

let gisLoadPromise: Promise<GoogleAccountsId> | null = null

/** Reset loader cache (for tests). */
export function _resetGisLoaderForTests(): void {
  gisLoadPromise = null
}

/** Singleton loader for https://accounts.google.com/gsi/client on web. */
export function loadGisScript(timeoutMs = 8000): Promise<GoogleAccountsId> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Identity Services requires a browser.'))
  }
  const existing = window.google?.accounts?.id
  if (existing) {
    return Promise.resolve(existing)
  }
  if (gisLoadPromise) {
    return gisLoadPromise
  }

  gisLoadPromise = new Promise<GoogleAccountsId>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      gisLoadPromise = null
      reject(new Error('Timed out loading Google sign-in.'))
    }, timeoutMs)

    const finishOk = () => {
      window.clearTimeout(timer)
      const api = window.google?.accounts?.id
      if (api) {
        resolve(api)
      } else {
        gisLoadPromise = null
        reject(new Error('Google Identity Services failed to initialize.'))
      }
    }

    const finishErr = () => {
      window.clearTimeout(timer)
      gisLoadPromise = null
      reject(new Error('Could not load Google sign-in script.'))
    }

    const currentScript = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`
    )
    if (currentScript) {
      if (window.google?.accounts?.id) {
        finishOk()
        return
      }
      currentScript.addEventListener('load', finishOk, { once: true })
      currentScript.addEventListener('error', finishErr, { once: true })
      return
    }

    const script = document.createElement('script')
    script.src = GIS_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = finishOk
    script.onerror = finishErr
    document.head.appendChild(script)
  })

  return gisLoadPromise
}

export type InitGisOptions = {
  clientId: string
  container: HTMLElement | null
  onCredential: (token: string, rawNonce: string) => void
  onError?: (error: Error) => void
  autoPrompt?: boolean
  buttonWidth?: number
}

/**
 * Initializes GIS with a fresh nonce pair, renders the official Google button
 * into container (if provided), and optionally triggers 1-click Google One-Tap.
 * Returns a cleanup callback that cancels any pending One-Tap prompt.
 */
export async function initGoogleIdentityServices(options: InitGisOptions): Promise<() => void> {
  const [gis, { rawNonce, hashedNonce }] = await Promise.all([loadGisScript(), generateNoncePair()])

  let cancelled = false

  gis.initialize({
    client_id: options.clientId,
    callback: (response) => {
      if (cancelled) return
      const token = String(response?.credential ?? '').trim()
      if (!token) {
        options.onError?.(new Error('Google sign-in did not return a credential.'))
        return
      }
      options.onCredential(token, rawNonce)
    },
    nonce: hashedNonce,
    ux_mode: 'popup',
    use_fedcm_for_prompt: true,
    cancel_on_tap_outside: true,
  })

  if (options.container) {
    options.container.innerHTML = ''
    gis.renderButton(options.container, {
      type: 'standard',
      theme: 'filled_black',
      size: 'large',
      text: 'continue_with',
      shape: 'pill',
      logo_alignment: 'left',
      width: options.buttonWidth ?? 320,
    })
  }

  if (options.autoPrompt !== false) {
    try {
      gis.prompt()
    } catch {
      // One-Tap prompt is best-effort; the rendered button remains usable.
    }
  }

  return () => {
    cancelled = true
    try {
      gis.cancel()
    } catch {
      // Ignore cancel errors during unmount.
    }
  }
}
