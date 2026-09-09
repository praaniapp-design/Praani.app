import { Platform } from 'react-native'
import {
  isPhoneOrTablet,
  isWhatsAppCampaignUrl,
  isIosDevice,
  isAndroidDevice,
  isInAppBrowser,
} from '../usePwaInstall'

type FakeMediaQueryList = {
  matches: boolean
  media: string
  addEventListener: () => void
  removeEventListener: () => void
  addListener: () => void
  removeListener: () => void
  dispatchEvent: () => boolean
  onchange: null
}

describe('isWhatsAppCampaignUrl', () => {
  it('detects src=wa', () => {
    expect(isWhatsAppCampaignUrl('?src=wa')).toBe(true)
    expect(isWhatsAppCampaignUrl('src=wa')).toBe(true)
    expect(isWhatsAppCampaignUrl('?src=whatsapp')).toBe(true)
  })

  it('detects install=1', () => {
    expect(isWhatsAppCampaignUrl('?install=1')).toBe(true)
    expect(isWhatsAppCampaignUrl('?foo=1&install=1')).toBe(true)
  })

  it('rejects unrelated query', () => {
    expect(isWhatsAppCampaignUrl('?src=email')).toBe(false)
    expect(isWhatsAppCampaignUrl('')).toBe(false)
    expect(isWhatsAppCampaignUrl('?install=0')).toBe(false)
  })
})

describe('device helpers (web)', () => {
  const originalPlatform = Platform.OS
  let userAgent = ''
  let maxTouchPoints = 0
  let matchMediaImpl: (query: string) => FakeMediaQueryList

  beforeAll(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, get: () => 'web' })
  })

  afterAll(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, get: () => originalPlatform })
  })

  beforeEach(() => {
    userAgent = ''
    maxTouchPoints = 0
    matchMediaImpl = (query: string) =>
      ({
        matches: false,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      } as FakeMediaQueryList)

    Object.defineProperty(global, 'navigator', {
      configurable: true,
      value: {
        get userAgent() {
          return userAgent
        },
        get maxTouchPoints() {
          return maxTouchPoints
        },
      },
    })
    Object.defineProperty(global, 'window', {
      configurable: true,
      value: {
        matchMedia: (q: string) => matchMediaImpl(q),
        navigator: global.navigator,
      },
    })
  })

  it('treats Android phones as phone/tablet', () => {
    userAgent = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Mobile Safari/537.36'
    expect(isPhoneOrTablet()).toBe(true)
    expect(isAndroidDevice()).toBe(true)
  })

  it('treats iPhone as phone/tablet', () => {
    userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'
    expect(isPhoneOrTablet()).toBe(true)
    expect(isIosDevice()).toBe(true)
  })

  it('treats iPadOS desktop UA with touch as tablet', () => {
    userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'
    maxTouchPoints = 5
    expect(isPhoneOrTablet()).toBe(true)
    expect(isIosDevice()).toBe(true)
  })

  it('skips desktop Mac without touch', () => {
    userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    maxTouchPoints = 0
    matchMediaImpl = (query: string) =>
      ({
        matches: query.includes('pointer: fine'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      } as FakeMediaQueryList)
    expect(isPhoneOrTablet()).toBe(false)
  })

  it('detects WhatsApp in-app browser', () => {
    userAgent = 'Mozilla/5.0 ... WhatsApp/2.24.0'
    expect(isInAppBrowser()).toBe(true)
  })
})
