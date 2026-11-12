/**
 * In-app browsers (WhatsApp, Instagram, Facebook, …) are embedded web views.
 * Google blocks OAuth in many of them ("disallowed_useragent") or returns the
 * result to a different browser, so sign-in looks like it "fell back".
 */
export type InAppBrowser =
  | 'WhatsApp'
  | 'Instagram'
  | 'Facebook'
  | 'Messenger'
  | 'LinkedIn'
  | 'Snapchat'
  | 'Line'
  | 'Telegram'
  | 'X'
  | 'WeChat'
  | 'app'

const RULES: Array<[RegExp, InAppBrowser]> = [
  [/WhatsApp/i, 'WhatsApp'],
  [/Instagram/i, 'Instagram'],
  [/FBAN\/Messenger|MessengerForiOS|FB_IAB\/MESSENGER/i, 'Messenger'],
  [/\bFBAN\b|\bFBAV\b|\bFB_IAB\b|\bFBIOS\b/i, 'Facebook'],
  [/LinkedInApp/i, 'LinkedIn'],
  [/Snapchat/i, 'Snapchat'],
  [/\bLine\//i, 'Line'],
  [/Telegram/i, 'Telegram'],
  [/Twitter(?:Android)?|TwitterForiPhone/i, 'X'],
  [/MicroMessenger/i, 'WeChat'],
]

export function detectInAppBrowser(ua: string | null | undefined): InAppBrowser | null {
  if (!ua) return null
  for (const [re, name] of RULES) {
    if (re.test(ua)) return name
  }
  // Generic Android WebView ("; wv)") — not Chrome itself.
  if (/Android/i.test(ua) && /;\s*wv\)/i.test(ua)) return 'app'
  return null
}

export function currentInAppBrowser(): InAppBrowser | null {
  if (typeof navigator === 'undefined') return null
  return detectInAppBrowser(navigator.userAgent)
}

export function isAndroidUa(ua: string | null | undefined): boolean {
  return Boolean(ua && /Android/i.test(ua))
}

/**
 * Android: an intent:// link opens the page in Chrome (or the default browser)
 * from most in-app views. iOS has no reliable equivalent, so we copy the link.
 */
export function openInBrowserUrl(href: string, ua: string | null | undefined): string | null {
  if (!isAndroidUa(ua)) return null
  try {
    const url = new URL(href)
    if (url.protocol !== 'https:') return null
    return `intent://${url.host}${url.pathname}${
      url.search
    }#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(url.toString())};end`
  } catch {
    return null
  }
}
