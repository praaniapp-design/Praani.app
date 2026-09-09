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

const SNOOZE_UNTIL_KEY = '@pwa/install-snooze-until'
const SESSION_COUNT_KEY = '@pwa/session-count'
/** Legacy permanent-dismiss key — cleared so old users get re-prompted. */
const LEGACY_DISMISS_KEY = '@pwa/install-dismissed'
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000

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
  ;(window as PwaWindow).__pwaDeferredPrompt = event
}

export type PwaInstallGuideKind = 'ios' | 'android' | 'in-app'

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
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
}

export function isAndroidDevice(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false
  }
  return /Android/i.test(navigator.userAgent)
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

export function isInAppBrowser(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent
  return /Instagram|FBAN|FBAV|Line\/|Twitter|LinkedInApp|WhatsApp/i.test(ua)
}

function resolveInstallGuideKind(): PwaInstallGuideKind {
  if (isInAppBrowser()) {
    return 'in-app'
  }
  if (isIosDevice()) {
    return 'ios'
  }
  return 'android'
}

type PwaInstallContextValue = {
  isInstalled: boolean
  isSnoozed: boolean
  isInAppBrowser: boolean
  isIosSafari: boolean
  isIosDevice: boolean
  isAndroidDevice: boolean
  showInstallBanner: boolean
  showIosCoachmark: boolean
  showInstallGuide: boolean
  showHomeInstallCard: boolean
  installGuideKind: PwaInstallGuideKind
  dismiss: () => Promise<void>
  closeInstallSheet: () => void
  openInstallGuide: () => void
  requestInstall: () => Promise<void>
  promptInstall: () => Promise<boolean>
  canPromptInstall: boolean
}

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null)

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isSnoozed, setIsSnoozed] = useState(false)
  const [sessionCount, setSessionCount] = useState(0)
  const [installSheetOpen, setInstallSheetOpen] = useState(false)
  const [installGuideKind, setInstallGuideKind] = useState<PwaInstallGuideKind>('ios')

  const stashPrompt = useCallback((event: BeforeInstallPromptEvent | null) => {
    deferredPromptRef.current = event
    writeStashedPrompt(event)
    setDeferredPrompt(event)
  }, [])

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return
    }

    const syncInstalled = () => setIsInstalled(isStandaloneDisplay())
    syncInstalled()

    const already = readStashedPrompt()
    if (already) {
      deferredPromptRef.current = already
      setDeferredPrompt(already)
    }

    void (async () => {
      await AsyncStorage.removeItem(LEGACY_DISMISS_KEY)
      const [snoozeRaw, countRaw] = await Promise.all([
        AsyncStorage.getItem(SNOOZE_UNTIL_KEY),
        AsyncStorage.getItem(SESSION_COUNT_KEY),
      ])
      const snoozeUntil = snoozeRaw ? parseInt(snoozeRaw, 10) : 0
      setIsSnoozed(Number.isFinite(snoozeUntil) && snoozeUntil > Date.now())
      const count = countRaw ? parseInt(countRaw, 10) : 0
      const next = count + 1
      await AsyncStorage.setItem(SESSION_COUNT_KEY, String(next))
      setSessionCount(next)
    })()

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      stashPrompt(e as BeforeInstallPromptEvent)
    }

    const onInstalled = () => {
      setIsInstalled(true)
      stashPrompt(null)
      setInstallSheetOpen(false)
      void AsyncStorage.removeItem(SNOOZE_UNTIL_KEY)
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
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
      for (const mq of mediaQueries) {
        if (typeof mq.removeEventListener === 'function') {
          mq.removeEventListener('change', onDisplayModeChange)
        } else {
          mq.removeListener(onDisplayModeChange)
        }
      }
    }
  }, [stashPrompt])

  /** Soft dismiss — reappear after 7 days. */
  const dismiss = useCallback(async () => {
    const until = Date.now() + SNOOZE_MS
    setIsSnoozed(true)
    setInstallSheetOpen(false)
    await AsyncStorage.setItem(SNOOZE_UNTIL_KEY, String(until))
  }, [])

  const closeInstallSheet = useCallback(() => {
    setInstallSheetOpen(false)
  }, [])

  const openInstallGuide = useCallback(() => {
    setInstallGuideKind(resolveInstallGuideKind())
    setInstallSheetOpen(true)
  }, [])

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
        return true
      }
      return false
    } catch {
      return false
    }
  }, [stashPrompt])

  const requestInstall = useCallback(async () => {
    if (isInstalled) {
      return
    }
    const event = deferredPromptRef.current ?? readStashedPrompt()
    if (event?.prompt) {
      await promptInstall()
      return
    }
    openInstallGuide()
  }, [isInstalled, openInstallGuide, promptInstall])

  /** Floating banner retired — always false. Profile / Home / KitJoin CTAs remain. */
  const showInstallBanner = false

  const showIosCoachmark = false

  const showInstallGuide = Platform.OS === 'web' && !isInstalled && installSheetOpen

  /** In-flow Home card after a little value; respects snooze. */
  const showHomeInstallCard =
    Platform.OS === 'web' && !isInstalled && !isSnoozed && sessionCount >= 2

  const value = useMemo<PwaInstallContextValue>(
    () => ({
      isInstalled,
      isSnoozed,
      isInAppBrowser: isInAppBrowser(),
      isIosSafari: isIosSafari(),
      isIosDevice: isIosDevice(),
      isAndroidDevice: isAndroidDevice(),
      showInstallBanner,
      showIosCoachmark,
      showInstallGuide,
      showHomeInstallCard,
      installGuideKind,
      dismiss,
      closeInstallSheet,
      openInstallGuide,
      requestInstall,
      promptInstall,
      canPromptInstall: Boolean(deferredPrompt) || Boolean(readStashedPrompt()),
    }),
    [
      closeInstallSheet,
      deferredPrompt,
      dismiss,
      installGuideKind,
      isInstalled,
      isSnoozed,
      openInstallGuide,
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
