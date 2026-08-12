import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Platform } from 'react-native'

const DISMISS_KEY = '@pwa/install-dismissed'
const SESSION_COUNT_KEY = '@pwa/session-count'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type PwaInstallGuideKind = 'ios' | 'android' | 'in-app'

function isStandaloneDisplay(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    nav.standalone === true
  )
}

export function isIosDevice(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
}

export function isAndroidDevice(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false
  return /Android/i.test(navigator.userAgent)
}

function isIosSafari(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const isIos = isIosDevice()
  const isSafari =
    /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|mercury|Instagram|FBAN|FBAV/.test(ua)
  return isIos && isSafari
}

export function isInAppBrowser(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /Instagram|FBAN|FBAV|Line\/|Twitter|LinkedInApp/i.test(ua)
}

function resolveInstallGuideKind(): PwaInstallGuideKind {
  if (isInAppBrowser()) return 'in-app'
  if (isIosDevice()) return 'ios'
  return 'android'
}

type PwaInstallContextValue = {
  isInstalled: boolean
  isDismissed: boolean
  isInAppBrowser: boolean
  isIosSafari: boolean
  isIosDevice: boolean
  isAndroidDevice: boolean
  showAndroidBanner: boolean
  showIosCoachmark: boolean
  showInstallGuide: boolean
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
  const [isInstalled, setIsInstalled] = useState(false)
  const [isDismissed, setIsDismissed] = useState(true)
  const [sessionCount, setSessionCount] = useState(0)
  const [installSheetOpen, setInstallSheetOpen] = useState(false)
  const [installGuideKind, setInstallGuideKind] = useState<PwaInstallGuideKind>('ios')

  useEffect(() => {
    if (Platform.OS !== 'web') return

    setIsInstalled(isStandaloneDisplay())

    void (async () => {
      const [dismissed, countRaw] = await Promise.all([
        AsyncStorage.getItem(DISMISS_KEY),
        AsyncStorage.getItem(SESSION_COUNT_KEY),
      ])
      setIsDismissed(dismissed === '1')
      const count = countRaw ? parseInt(countRaw, 10) : 0
      const next = count + 1
      await AsyncStorage.setItem(SESSION_COUNT_KEY, String(next))
      setSessionCount(next)
    })()

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    const onInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
      setInstallSheetOpen(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const dismiss = useCallback(async () => {
    setIsDismissed(true)
    setInstallSheetOpen(false)
    await AsyncStorage.setItem(DISMISS_KEY, '1')
  }, [])

  const closeInstallSheet = useCallback(() => {
    setInstallSheetOpen(false)
  }, [])

  const openInstallGuide = useCallback(() => {
    setInstallGuideKind(resolveInstallGuideKind())
    setInstallSheetOpen(true)
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false
    await deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    if (choice.outcome === 'accepted') {
      setIsInstalled(true)
      setInstallSheetOpen(false)
      return true
    }
    return false
  }, [deferredPrompt])

  const requestInstall = useCallback(async () => {
    if (isInstalled) return
    if (deferredPrompt) {
      await promptInstall()
      return
    }
    openInstallGuide()
  }, [deferredPrompt, isInstalled, openInstallGuide, promptInstall])

  const showAndroidBanner =
    Platform.OS === 'web' &&
    !isInstalled &&
    !isDismissed &&
    Boolean(deferredPrompt) &&
    sessionCount >= 2

  const showIosCoachmark =
    Platform.OS === 'web' && !isInstalled && !isDismissed && isIosSafari() && sessionCount >= 1

  const showInstallGuide =
    Platform.OS === 'web' && !isInstalled && (installSheetOpen || showIosCoachmark)

  const value = useMemo<PwaInstallContextValue>(
    () => ({
      isInstalled,
      isDismissed,
      isInAppBrowser: isInAppBrowser(),
      isIosSafari: isIosSafari(),
      isIosDevice: isIosDevice(),
      isAndroidDevice: isAndroidDevice(),
      showAndroidBanner,
      showIosCoachmark,
      showInstallGuide,
      installGuideKind:
        showIosCoachmark && !installSheetOpen ? resolveInstallGuideKind() : installGuideKind,
      dismiss,
      closeInstallSheet,
      openInstallGuide,
      requestInstall,
      promptInstall,
      canPromptInstall: Boolean(deferredPrompt),
    }),
    [
      closeInstallSheet,
      deferredPrompt,
      dismiss,
      installGuideKind,
      installSheetOpen,
      isDismissed,
      isInstalled,
      openInstallGuide,
      promptInstall,
      requestInstall,
      showAndroidBanner,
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
