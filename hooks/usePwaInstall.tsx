import AsyncStorage from '@react-native-async-storage/async-storage'
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { Platform } from 'react-native'
import { AppConfig } from '../constants/AppConfig'

/** Legacy keys — cleared once so old snooze / session gates do not hide the card. */
const SNOOZE_UNTIL_KEY = '@pwa/install-snooze-until'

/** Milliseconds of install-nudge snooze after dismiss. */
export const INSTALL_SNOOZE_MS = 7 * 24 * 60 * 60 * 1000

export function installSnoozeUntilKey(): string {
  return SNOOZE_UNTIL_KEY
}
const SESSION_COUNT_KEY = '@pwa/session-count'
const LEGACY_DISMISS_KEY = '@pwa/install-dismissed'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type PwaWindow = Window & {
  __pwaDeferredPrompt?: BeforeInstallPromptEvent | null
}

function readStashedPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window === 'undefined') {
    return null
  }
  return (window as PwaWindow).__pwaDeferredPrompt ?? null
}

function writeStashedPrompt(event: BeforeInstallPromptEvent | null) {
  if (typeof window === 'undefined') {
    return
  }
  const w = window as PwaWindow
  w.__pwaDeferredPrompt = event
}

export type PwaInstallGuideKind =
  | 'hidden'
  | 'native'
  | 'ios-safari'
  | 'ios-chrome'
  | 'ios-inapp'
  | 'android'
  | 'android-inapp'

/** True when Praani is already running as an installed app (not a browser tab). */
export function isInstalledPwa(): boolean {
  return isStandaloneDisplay()
}

function isStandaloneDisplay(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return false
  }
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    nav.standalone === true
  )
}

export function isIosDevice(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent
  if (/iPad|iPhone|iPod/.test(ua)) {
    return true
  }
  // iPadOS 13+ often reports as Macintosh with touch
  return /Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1
}

export function isAndroidDevice(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false
  }
  return /Android/i.test(navigator.userAgent)
}

/**
 * Phone or tablet only — laptops/desktops should not see install nudges.
 * Exported for unit tests.
 */
export function isPhoneOrTablet(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }

  const ua = navigator.userAgent
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } }

  if (/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)) {
    return true
  }
  if (/iPad/i.test(ua)) {
    return true
  }
  // iPadOS desktop UA
  if (/Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1) {
    return true
  }
  if (nav.userAgentData?.mobile === true) {
    return true
  }

  try {
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const fine = window.matchMedia('(pointer: fine)').matches
    const hoverNone = window.matchMedia('(hover: none)').matches
    // Primary touch device without mouse hover → phone/tablet
    if (coarse && hoverNone) {
      return true
    }
    // Fine pointer, no coarse → laptop/desktop
    if (fine && !coarse) {
      return false
    }
  } catch {
    // matchMedia unavailable
  }

  return false
}

function isIosSafari(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent
  const isIos = isIosDevice()
  const isSafari =
    /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|mercury|Instagram|FBAN|FBAV/.test(ua)
  return isIos && isSafari
}

/** Chrome / Firefox / Edge on iOS — cannot install to Home Screen natively. */
export function isIosAlternateBrowser(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false
  }
  if (!isIosDevice() || isInAppBrowser()) {
    return false
  }
  return /CriOS|FxiOS|EdgiOS|OPiOS|mercury/i.test(navigator.userAgent)
}

export function isInAppBrowser(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent
  return /Instagram|FBAN|FBAV|Line\/|Twitter|LinkedInApp|WhatsApp/i.test(ua)
}

/** Session flag: user left /join without installing — boost Home install card. */
export const JOIN_INSTALL_PENDING_KEY = 'praani_join_install_pending'

export function markJoinInstallPending(): void {
  if (typeof sessionStorage === 'undefined') {
    return
  }
  try {
    sessionStorage.setItem(JOIN_INSTALL_PENDING_KEY, '1')
  } catch {
    /* private mode */
  }
}

export function clearJoinInstallPending(): void {
  if (typeof sessionStorage === 'undefined') {
    return
  }
  try {
    sessionStorage.removeItem(JOIN_INSTALL_PENDING_KEY)
  } catch {
    /* private mode */
  }
}

export function readJoinInstallPending(): boolean {
  if (typeof sessionStorage === 'undefined') {
    return false
  }
  try {
    return sessionStorage.getItem(JOIN_INSTALL_PENDING_KEY) === '1'
  } catch {
    return false
  }
}

/** True when the path is the dedicated install gateway `/join`. */
export function isJoinInstallPath(pathname?: string): boolean {
  try {
    const path = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '')
    const normalized = (path.replace(/\/+$/, '') || '/').toLowerCase()
    return normalized === '/join' || normalized.endsWith('/join')
  } catch {
    return false
  }
}

/** True when opened from WhatsApp / install campaign links (?src=wa or ?install=1). */
export function isWhatsAppCampaignUrl(search?: string): boolean {
  if (typeof window === 'undefined' && search == null) {
    return false
  }
  try {
    const raw = search ?? window.location.search
    const params = new URLSearchParams(raw.startsWith('?') ? raw.slice(1) : raw)
    const src = (params.get('src') ?? '').toLowerCase()
    return src === 'wa' || src === 'whatsapp' || params.get('install') === '1'
  } catch {
    return false
  }
}

/** Campaign entry: query flags and/or `/join` gateway. */
export function isInstallCampaignEntry(search?: string, pathname?: string): boolean {
  return isWhatsAppCampaignUrl(search) || isJoinInstallPath(pathname)
}

/**
 * Context-aware install guide — never tell Chrome iOS users to “tap Share in Safari”
 * while they are still in Chrome.
 */
export function resolveInstallGuideKind(options?: {
  canPromptInstall?: boolean
  standalone?: boolean
}): PwaInstallGuideKind {
  if (options?.standalone ?? isStandaloneDisplay()) {
    return 'hidden'
  }
  if (isInAppBrowser()) {
    return isIosDevice() ? 'ios-inapp' : 'android-inapp'
  }
  if (isIosDevice()) {
    if (isIosSafari()) {
      return 'ios-safari'
    }
    if (isIosAlternateBrowser()) {
      return 'ios-chrome'
    }
    // Unknown iOS browser — treat like Chrome (Safari required).
    return 'ios-chrome'
  }
  if (isAndroidDevice()) {
    if (options?.canPromptInstall) {
      return 'native'
    }
    return 'android'
  }
  return 'android'
}

function buildChromeIntentUrl(href: string): string {
  try {
    const u = new URL(href)
    const pathAndQuery = `${u.pathname}${u.search}${u.hash}`
    return `intent://${
      u.host
    }${pathAndQuery}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(
      href
    )};end`
  } catch {
    return href
  }
}

type PwaInstallContextValue = {
  isInstalled: boolean
  /** @deprecated Alias for dismissedThisVisit — kept for callers that still read isSnoozed. */
  isSnoozed: boolean
  dismissedThisVisit: boolean
  isInAppBrowser: boolean
  isIosSafari: boolean
  isIosDevice: boolean
  isAndroidDevice: boolean
  isPhoneOrTablet: boolean
  fromWhatsAppCampaign: boolean
  /** User continued from /join without installing — Home card should show immediately. */
  fromJoinPending: boolean
  showInstallBanner: boolean
  showIosCoachmark: boolean
  showInstallGuide: boolean
  showHomeInstallCard: boolean
  installGuideKind: PwaInstallGuideKind
  dismiss: () => Promise<void>
  closeInstallSheet: () => void
  openInstallGuide: () => void
  openInSystemBrowser: () => Promise<void>
  requestInstall: () => Promise<void>
  promptInstall: () => Promise<boolean>
  canPromptInstall: boolean
  /** Copy current URL (or install URL) for paste-into-Safari flows. */
  copyInstallLink: () => Promise<boolean>
  /** Call when leaving /join without installing so Home keeps the install nudge. */
  markJoinInstallPending: () => void
}

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null)

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false)
  const [installSheetOpen, setInstallSheetOpen] = useState(false)
  const [installGuideKind, setInstallGuideKind] = useState<PwaInstallGuideKind>('ios-safari')
  const [phoneOrTablet, setPhoneOrTablet] = useState(false)
  const [fromWhatsAppCampaign, setFromWhatsAppCampaign] = useState(false)
  const [fromJoinPending, setFromJoinPending] = useState(false)
  const [installSnoozed, setInstallSnoozed] = useState(false)

  const stashPrompt = useCallback((event: BeforeInstallPromptEvent | null) => {
    deferredPromptRef.current = event
    writeStashedPrompt(event)
    setDeferredPrompt(event)
  }, [])

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return
    }

    setPhoneOrTablet(isPhoneOrTablet())
    setFromWhatsAppCampaign(isInstallCampaignEntry())
    setFromJoinPending(readJoinInstallPending())
    void (async () => {
      try {
        const raw = await AsyncStorage.getItem(SNOOZE_UNTIL_KEY)
        const until = raw ? Number(raw) : 0
        if (until > Date.now()) {
          setInstallSnoozed(true)
          setDismissedThisVisit(true)
        } else if (raw) {
          await AsyncStorage.removeItem(SNOOZE_UNTIL_KEY)
        }
      } catch {
        /* private mode */
      }
    })()

    const syncInstalled = () => {
      const installed = isStandaloneDisplay()
      setIsInstalled(installed)
      if (installed) {
        clearJoinInstallPending()
        setFromJoinPending(false)
      }
    }
    syncInstalled()

    const already = readStashedPrompt()
    if (already) {
      deferredPromptRef.current = already
      setDeferredPrompt(already)
    }

    // Clear old forever-dismiss + session-count keys; keep the 7-day snooze.
    void (async () => {
      await Promise.all([
        AsyncStorage.removeItem(LEGACY_DISMISS_KEY),
        AsyncStorage.removeItem(SESSION_COUNT_KEY),
      ])
    })()

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      stashPrompt(promptEvent)
      // Query-campaign links only: fire Chrome's install dialog when allowed.
      // `/join` waits for an explicit Install tap (user gesture).
      if (
        isInstallCampaignEntry() &&
        !isJoinInstallPath() &&
        !isInAppBrowser() &&
        !isStandaloneDisplay()
      ) {
        void (async () => {
          try {
            await promptEvent.prompt()
            const choice = await promptEvent.userChoice
            stashPrompt(null)
            if (choice.outcome === 'accepted') {
              setIsInstalled(true)
              setInstallSheetOpen(false)
              clearJoinInstallPending()
              setFromJoinPending(false)
            }
          } catch {
            /* fall through to manual guide via campaign effect */
          }
        })()
      }
    }

    const onInstalled = () => {
      setIsInstalled(true)
      stashPrompt(null)
      setInstallSheetOpen(false)
      clearJoinInstallPending()
      setFromJoinPending(false)
    }

    const mediaQueries = [
      window.matchMedia('(display-mode: standalone)'),
      window.matchMedia('(display-mode: fullscreen)'),
      window.matchMedia('(display-mode: minimal-ui)'),
    ]
    const onDisplayModeChange = () => syncInstalled()
    for (const mq of mediaQueries) {
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onDisplayModeChange)
      } else {
        mq.addListener(onDisplayModeChange)
      }
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncInstalled()
      }
    }
    const onFocus = () => syncInstalled()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onFocus)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onFocus)
      for (const mq of mediaQueries) {
        if (typeof mq.removeEventListener === 'function') {
          mq.removeEventListener('change', onDisplayModeChange)
        } else {
          mq.removeListener(onDisplayModeChange)
        }
      }
    }
  }, [stashPrompt])

  /**
   * WhatsApp / ?install=1 / /join links.
   * - `/join`: in-app Android → Chrome Intent only (no auto BIP).
   * - Query campaigns: may auto-prompt when BIP is ready.
   */
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return
    }
    if (!fromWhatsAppCampaign || isInstalled) {
      return
    }

    let cancelled = false
    const timer = window.setTimeout(() => {
      if (cancelled) {
        return
      }
      if (isStandaloneDisplay()) {
        return
      }
      if (isInAppBrowser() && isAndroidDevice()) {
        window.location.href = buildChromeIntentUrl(window.location.href)
        return
      }
      // Dedicated gateway: wait for Install button — do not auto-fire BIP.
      if (isJoinInstallPath()) {
        return
      }
      void (async () => {
        const event = deferredPromptRef.current ?? readStashedPrompt()
        if (event?.prompt && !isInAppBrowser()) {
          try {
            await event.prompt()
            const choice = await event.userChoice
            stashPrompt(null)
            if (choice.outcome === 'accepted') {
              setIsInstalled(true)
              setInstallSheetOpen(false)
              clearJoinInstallPending()
              setFromJoinPending(false)
              return
            }
          } catch {
            /* show guide */
          }
        }
        if (!cancelled) {
          setInstallGuideKind(
            resolveInstallGuideKind({
              canPromptInstall: Boolean(deferredPromptRef.current ?? readStashedPrompt()),
            })
          )
          setInstallSheetOpen(true)
        }
      })()
    }, 500)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [fromWhatsAppCampaign, isInstalled, stashPrompt])

  /** Hide Home / after-session install nudges for 7 days. */
  const dismiss = useCallback(async () => {
    const until = Date.now() + INSTALL_SNOOZE_MS
    setInstallSnoozed(true)
    setDismissedThisVisit(true)
    setInstallSheetOpen(false)
    try {
      await AsyncStorage.setItem(SNOOZE_UNTIL_KEY, String(until))
    } catch {
      /* private mode — still hidden this visit */
    }
  }, [])

  const closeInstallSheet = useCallback(() => {
    setInstallSheetOpen(false)
  }, [])

  const openInstallGuide = useCallback(() => {
    setInstallGuideKind(
      resolveInstallGuideKind({
        canPromptInstall: Boolean(deferredPromptRef.current ?? readStashedPrompt()),
      })
    )
    setInstallSheetOpen(true)
  }, [])

  const copyInstallLink = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return false
    }
    const href = window.location.href || AppConfig.siteUrl || AppConfig.installUrl
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(href)
        return true
      }
    } catch {
      /* fall through */
    }
    try {
      const ta = document.createElement('textarea')
      ta.value = href
      ta.setAttribute('readonly', '')
      ta.style.position = 'absolute'
      ta.style.left = '-9999px'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }, [])

  const openInSystemBrowser = useCallback(async () => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return
    }
    const href = window.location.href || AppConfig.siteUrl

    if (isAndroidDevice()) {
      window.location.href = buildChromeIntentUrl(href)
      return
    }

    // iOS in-app / Chrome: cannot force Safari — show correct steps + copy link.
    openInstallGuide()
  }, [openInstallGuide])

  const promptInstall = useCallback(async () => {
    const event = deferredPromptRef.current ?? readStashedPrompt()
    if (!event?.prompt) {
      return false
    }
    try {
      await event.prompt()
      const choice = await event.userChoice
      stashPrompt(null)
      if (choice.outcome === 'accepted') {
        setIsInstalled(true)
        setInstallSheetOpen(false)
        clearJoinInstallPending()
        setFromJoinPending(false)
        return true
      }
      return false
    } catch {
      return false
    }
  }, [stashPrompt])

  const markJoinPending = useCallback(() => {
    markJoinInstallPending()
    setFromJoinPending(true)
  }, [])

  const requestInstall = useCallback(async () => {
    if (isInstalled) {
      return
    }
    if (isInAppBrowser()) {
      await openInSystemBrowser()
      return
    }
    // Android/Chrome: fire the native install prompt immediately when available.
    const event = deferredPromptRef.current ?? readStashedPrompt()
    if (event?.prompt) {
      const accepted = await promptInstall()
      if (accepted) {
        return
      }
      // User dismissed native prompt — fall through to manual guide.
    }
    // iOS (and Android without deferred prompt): show clear Share / menu steps.
    openInstallGuide()
  }, [isInstalled, openInSystemBrowser, openInstallGuide, promptInstall])

  /** Floating banner retired — always false. Profile / Home / KitJoin CTAs remain. */
  const showInstallBanner = false

  const showIosCoachmark = false

  const showInstallGuide = Platform.OS === 'web' && !isInstalled && installSheetOpen

  /** Phone/tablet web, not installed, not in the 7-day snooze. Never on welcome (Home only). */
  const showHomeInstallCard =
    Platform.OS === 'web' && phoneOrTablet && !isInstalled && !installSnoozed && !dismissedThisVisit

  const liveGuideKind = resolveInstallGuideKind({
    canPromptInstall: Boolean(deferredPrompt) || Boolean(readStashedPrompt()),
    standalone: isInstalled,
  })

  const value = useMemo<PwaInstallContextValue>(
    () => ({
      isInstalled,
      isSnoozed: dismissedThisVisit,
      dismissedThisVisit,
      isInAppBrowser: isInAppBrowser(),
      isIosSafari: isIosSafari(),
      isIosDevice: isIosDevice(),
      isAndroidDevice: isAndroidDevice(),
      isPhoneOrTablet: phoneOrTablet,
      fromWhatsAppCampaign,
      fromJoinPending,
      showInstallBanner,
      showIosCoachmark,
      showInstallGuide,
      showHomeInstallCard,
      // Prefer sheet-open kind when sheet is visible; otherwise live detection for cards.
      installGuideKind: showInstallGuide ? installGuideKind : liveGuideKind,
      dismiss,
      closeInstallSheet,
      openInstallGuide,
      openInSystemBrowser,
      requestInstall,
      promptInstall,
      canPromptInstall: Boolean(deferredPrompt) || Boolean(readStashedPrompt()),
      copyInstallLink,
      markJoinInstallPending: markJoinPending,
    }),
    [
      closeInstallSheet,
      copyInstallLink,
      deferredPrompt,
      dismiss,
      dismissedThisVisit,
      fromJoinPending,
      fromWhatsAppCampaign,
      installGuideKind,
      installSnoozed,
      isInstalled,
      liveGuideKind,
      markJoinPending,
      openInSystemBrowser,
      openInstallGuide,
      phoneOrTablet,
      promptInstall,
      requestInstall,
      showHomeInstallCard,
      showInstallBanner,
      showInstallGuide,
      showIosCoachmark,
    ]
  )

  return React.createElement(PwaInstallContext.Provider, { value }, children)
}

export function usePwaInstall(): PwaInstallContextValue {
  const ctx = useContext(PwaInstallContext)
  if (!ctx) {
    throw new Error('usePwaInstall must be used within PwaInstallProvider')
  }
  return ctx
}
