import { useCallback, useEffect, useState } from 'react'
import { Platform } from 'react-native'

export function useServiceWorkerUpdate() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null)

  useEffect(() => {
    if (Platform.OS !== 'web' || !('serviceWorker' in navigator)) {
      return
    }

    const onControllerChange = () => {
      window.location.reload()
    }

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)

    void navigator.serviceWorker.getRegistration().then((registration) => {
      if (!registration) {
        return
      }

      void registration.update().catch(() => {})
      if (registration.waiting && navigator.serviceWorker.controller) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' })
      }

      registration.addEventListener('updatefound', () => {
        const installing = registration.installing
        if (!installing) {
          return
        }
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            // Apply right away (reloads via controllerchange) so no one keeps an old bundle.
            ;(registration.waiting ?? installing).postMessage({ type: 'SKIP_WAITING' })
          }
        })
      })
    })

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
    }
  }, [])

  const applyUpdate = useCallback(() => {
    if (!waitingWorker) {
      return
    }
    waitingWorker.postMessage({ type: 'SKIP_WAITING' })
    setWaitingWorker(null)
  }, [waitingWorker])

  return {
    updateAvailable: Boolean(waitingWorker),
    applyUpdate,
  }
}
