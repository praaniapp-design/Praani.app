import { Platform } from 'react-native'
import {
  isPhoneOrTablet,
  isWhatsAppCampaignUrl,
  isJoinInstallPath,
  isInstallCampaignEntry,
  isIosDevice,
  isAndroidDevice,
  isInAppBrowser,
  isIosAlternateBrowser,
  resolveInstallGuideKind,
  markJoinInstallPending,
  clearJoinInstallPending,
  readJoinInstallPending,
  JOIN_INSTALL_PENDING_KEY,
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

describe('isJoinInstallPath', () => {
  it('detects /join and trailing slash variants', () => {
    expect(isJoinInstallPath('/join')).toBe(true)
    expect(isJoinInstallPath('/join/')).toBe(true)
    expect(isJoinInstallPath('/JOIN')).toBe(true)
  })

  it('rejects other paths', () => {
    expect(isJoinInstallPath('/')).toBe(false)
    expect(isJoinInstallPath('/membership')).toBe(false)
    expect(isJoinInstallPath('/join/extra')).toBe(false)
  })
})

describe('isInstallCampaignEntry', () => {
  it('is true for query campaign or /join path', () => {
    expect(isInstallCampaignEntry('?install=1', '/')).toBe(true)
    expect(isInstallCampaignEntry('', '/join')).toBe(true)
    expect(isInstallCampaignEntry('?src=wa', '/join')).toBe(true)
  })

  it('is false for plain home', () => {
    expect(isInstallCampaignEntry('', '/')).toBe(false)
    expect(isInstallCampaignEntry('?src=email', '/home')).toBe(false)
  })
})

describe('join install pending session flag', () => {
  const store: Record<string, string> = {}

  beforeEach(() => {
    Object.keys(store).forEach((k) => delete store[k])
    Object.defineProperty(global, 'sessionStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v
        },
        removeItem: (k: string) => {
          delete store[k]
        },
      },
    })
  })

  it('marks and clears pending flag', () => {
    expect(readJoinInstallPending()).toBe(false)
    markJoinInstallPending()
    expect(store[JOIN_INSTALL_PENDING_KEY]).toBe('1')
    expect(readJoinInstallPending()).toBe(true)
    clearJoinInstallPending()
    expect(readJoinInstallPending()).toBe(false)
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

describe('resolveInstallGuideKind', () => {
  const originalPlatform = Platform.OS
  let userAgent = ''

  beforeAll(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, get: () => 'web' })
  })

  afterAll(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, get: () => originalPlatform })
  })

  beforeEach(() => {
    userAgent = ''
    Object.defineProperty(global, 'navigator', {
      configurable: true,
      value: {
        get userAgent() {
          return userAgent
        },
        maxTouchPoints: 5,
      },
    })
    Object.defineProperty(global, 'window', {
      configurable: true,
      value: {
        matchMedia: () => ({
          matches: false,
          media: '',
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
          addListener: () => undefined,
          removeListener: () => undefined,
          dispatchEvent: () => false,
          onchange: null,
        }),
        navigator: global.navigator,
      },
    })
  })

  it('returns hidden when already standalone', () => {
    userAgent =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15'
    expect(resolveInstallGuideKind({ standalone: true })).toBe('hidden')
  })

  it('returns ios-safari for Safari on iPhone', () => {
    userAgent =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
    expect(resolveInstallGuideKind({ standalone: false })).toBe('ios-safari')
  })

  it('returns ios-chrome for Chrome on iPhone (never fake Safari Share)', () => {
    userAgent =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.0.0 Mobile/15E148 Safari/604.1'
    expect(isIosAlternateBrowser()).toBe(true)
    expect(resolveInstallGuideKind({ standalone: false })).toBe('ios-chrome')
  })

  it('returns ios-inapp for WhatsApp on iPhone', () => {
    userAgent =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 WhatsApp/2.24.0'
    expect(resolveInstallGuideKind({ standalone: false })).toBe('ios-inapp')
  })

  it('returns android-inapp for WhatsApp on Android', () => {
    userAgent = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 WhatsApp/2.24.0'
    expect(resolveInstallGuideKind({ standalone: false })).toBe('android-inapp')
  })

  it('returns native when Android can prompt install', () => {
    userAgent =
      'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile'
    expect(resolveInstallGuideKind({ standalone: false, canPromptInstall: true })).toBe('native')
  })

  it('returns android menu guide when no BIP', () => {
    userAgent =
      'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile'
    expect(resolveInstallGuideKind({ standalone: false, canPromptInstall: false })).toBe('android')
  })
})

describe('install snooze constants', () => {
  it('snoozes for 7 days', () => {
    const { INSTALL_SNOOZE_MS, installSnoozeUntilKey } =
      require('../usePwaInstall') as typeof import('../usePwaInstall')
    expect(INSTALL_SNOOZE_MS).toBe(7 * 24 * 60 * 60 * 1000)
    expect(installSnoozeUntilKey()).toBe('@pwa/install-snooze-until')
  })
})
