import * as Font from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import * as React from 'react'

/**
 * Same family names as constants/HomeTypography.ts.
 * Files live in assets/fonts so the web export does not reference
 * /assets/node_modules/ (Cloudflare Pages drops every node_modules directory).
 */
const APP_FONTS = {
  Inter_400Regular: require('../assets/fonts/Inter_400Regular.ttf'),
  Inter_500Medium: require('../assets/fonts/Inter_500Medium.ttf'),
  Inter_600SemiBold: require('../assets/fonts/Inter_600SemiBold.ttf'),
  Inter_700Bold: require('../assets/fonts/Inter_700Bold.ttf'),
  Inter_800ExtraBold: require('../assets/fonts/Inter_800ExtraBold.ttf'),
  Fraunces_400Regular: require('../assets/fonts/Fraunces_400Regular.ttf'),
  Fraunces_500Medium: require('../assets/fonts/Fraunces_500Medium.ttf'),
  Fraunces_600SemiBold: require('../assets/fonts/Fraunces_600SemiBold.ttf'),
  Fraunces_700Bold: require('../assets/fonts/Fraunces_700Bold.ttf'),
}

export default function useCachedResources() {
  const [isLoadingComplete, setLoadingComplete] = React.useState(false)

  // Load any resources or data that we need prior to rendering the app
  React.useEffect(() => {
    async function loadResourcesAndDataAsync() {
      try {
        SplashScreen.preventAutoHideAsync()

        // Load fonts
        await Font.loadAsync(APP_FONTS)
      } catch (e) {
        if (__DEV__) {
          console.warn('[useCachedResources] font load failed', e)
        }
      } finally {
        setLoadingComplete(true)
      }
    }

    loadResourcesAndDataAsync()
  }, [])

  return isLoadingComplete
}
