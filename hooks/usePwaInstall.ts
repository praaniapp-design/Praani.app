import AsyncStorage from '@react-native-async-storage/async-storage'
import { useCallback, useEffect, useState } from 'react'
import { Platform } from 'react-native'

const DISMISS_KEY = '@pwa/install-dismissed'
const SESSION_COUNT_KEY = '@pwa/session-count'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isStandaloneDisplay(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    nav.standalone === true
  )
}

function isIosSafari(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const isIos = /iPad|iPhone|iPod/.test(ua)
  const isSafari =
    /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|mercury|Instagram|FBAN|FBAV/.test(ua)
  return isIos && isSafari
}

function isInAppBrowser(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /Instagram|FBAN|FBAV|Line\/|Twitter|LinkedInApp/i.test(ua)
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isDismissed, setIsDismissed] = useState(true)
  const [sessionCount, setSessionCount] = useState(0)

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
    await AsyncStorage.setItem(DISMISS_KEY, '1')
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false
    await deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    if (choice.outcome === 'accepted') {
      setIsInstalled(true)
      return true
    }
    return false
  }, [deferredPrompt])

  const showAndroidBanner =
    Platform.OS === 'web' &&
    !isInstalled &&
    !isDismissed &&
    Boolean(deferredPrompt) &&
    sessionCount >= 2

  const showIosCoachmark =
    Platform.OS === 'web' && !isInstalled && !isDismissed && isIosSafari() && sessionCount >= 1

  return {
    isInstalled,
    isDismissed,
    isInAppBrowser: isInAppBrowser(),
    isIosSafari: isIosSafari(),
    showAndroidBanner,
    showIosCoachmark,
    dismiss,
    promptInstall,
    canPromptInstall: Boolean(deferredPrompt),
  }
}
