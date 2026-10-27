import * as Font from 'expo-font'
import { FontDisplay } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import * as React from 'react'

/**
 * Web fonts are static files in public/fonts (copied into dist as /fonts).
 * Metro's asset extensions include ttf/otf and not woff2, so these are not require()d.
 * Family names match constants/HomeTypography.ts.
 * The app renders after at most WEB_FONT_WAIT_MS; faces keep loading and swap in.
 */
const WEB_FONT_WAIT_MS = 1500

function face(file: string) {
  return { uri: `/fonts/${file}`, display: FontDisplay.SWAP }
}

const APP_FONTS = {
  Inter_400Regular: face('Inter_400Regular.woff2'),
  Inter_500Medium: face('Inter_500Medium.woff2'),
  Inter_600SemiBold: face('Inter_600SemiBold.woff2'),
  Inter_700Bold: face('Inter_700Bold.woff2'),
  Inter_800ExtraBold: face('Inter_800ExtraBold.woff2'),
  Fraunces_400Regular: face('Fraunces_400Regular.woff2'),
  Fraunces_400Regular_Italic: face('Fraunces_400Regular_Italic.woff2'),
  Fraunces_500Medium: face('Fraunces_500Medium.woff2'),
  Fraunces_600SemiBold: face('Fraunces_600SemiBold.woff2'),
  Fraunces_700Bold: face('Fraunces_700Bold.woff2'),
}

export default function useCachedResources() {
  const [isLoadingComplete, setLoadingComplete] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    async function loadResourcesAndDataAsync() {
      try {
        SplashScreen.preventAutoHideAsync()

        const load = Font.loadAsync(APP_FONTS).catch((e) => {
          if (__DEV__) {
            console.warn('[useCachedResources] font load failed', e)
          }
        })
        await Promise.race([
          load.then(() => {
            if (timer) {
              clearTimeout(timer)
            }
          }),
          new Promise<void>((resolve) => {
            timer = setTimeout(resolve, WEB_FONT_WAIT_MS)
          }),
        ])
      } catch (e) {
        if (__DEV__) {
          console.warn('[useCachedResources] font load failed', e)
        }
      } finally {
        if (!cancelled) {
          setLoadingComplete(true)
        }
      }
    }

    loadResourcesAndDataAsync()
    return () => {
      cancelled = true
      if (timer) {
        clearTimeout(timer)
      }
    }
  }, [])

  return isLoadingComplete
}
