import { detectInAppBrowser, openInBrowserUrl } from '../utils/inAppBrowser'

const UA = {
  whatsappAndroid:
    'Mozilla/5.0 (Linux; Android 13; SM-A515F Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0 Mobile Safari/537.36 WhatsApp/2.23.24.76',
  whatsappIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/23.24.76',
  instagram:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 307.0.0.34.111',
  facebook:
    'Mozilla/5.0 (Linux; Android 12; Pixel 6 Build/SQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/118.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/440.0.0.0;]',
  androidWebView:
    'Mozilla/5.0 (Linux; Android 11; RMX2001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/116.0 Mobile Safari/537.36',
  chromeAndroid:
    'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
  safariIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  chromeDesktop:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  edgeDesktop:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36 Edg/120.0',
}

describe('in-app browser detection', () => {
  it('flags WhatsApp, Instagram, Facebook and generic Android web views', () => {
    expect(detectInAppBrowser(UA.whatsappAndroid)).toBe('WhatsApp')
    expect(detectInAppBrowser(UA.whatsappIos)).toBe('WhatsApp')
    expect(detectInAppBrowser(UA.instagram)).toBe('Instagram')
    expect(detectInAppBrowser(UA.facebook)).toBe('Facebook')
    expect(detectInAppBrowser(UA.androidWebView)).toBe('app')
  })

  it('never prompts people already in a real browser', () => {
    expect(detectInAppBrowser(UA.chromeAndroid)).toBeNull()
    expect(detectInAppBrowser(UA.safariIos)).toBeNull()
    expect(detectInAppBrowser(UA.chromeDesktop)).toBeNull()
    expect(detectInAppBrowser(UA.edgeDesktop)).toBeNull()
    expect(detectInAppBrowser('')).toBeNull()
  })

  it('builds an Android intent link to open the page in the browser; none on iOS', () => {
    const intent = openInBrowserUrl('https://praani.app/membership', UA.whatsappAndroid)
    expect(intent).toMatch(/^intent:\/\/praani\.app\/membership#Intent;scheme=https;/)
    expect(intent).toContain(encodeURIComponent('https://praani.app/membership'))
    expect(openInBrowserUrl('https://praani.app/membership', UA.whatsappIos)).toBeNull()
  })
})
