import 'react-native-get-random-values'
import { Buffer } from 'buffer'
import { Platform } from 'react-native'
import { enableScreens } from 'react-native-screens'

if (Platform.OS === 'web') {
  enableScreens(false)
}

const g = globalThis as typeof globalThis & { Buffer?: typeof Buffer }
if (g.Buffer === undefined) {
  g.Buffer = Buffer
}

import { Provider } from 'react-redux'
import { StatusBar } from 'expo-status-bar'
import React from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Provider as PaperProvider } from 'react-native-paper'

import useCachedResources from './hooks/useCachedResources'
import useColorScheme from './hooks/useColorScheme'
import Navigation from './navigation'
import { store, persistor } from './redux/store'
import { PersistGate } from 'redux-persist/integration/react'
import useSetNavigationBarColor from './hooks/useSetNavigationBarColor'
import { OfflineBanner } from './components/OfflineBanner'
import { PwaInstallBanner } from './components/PwaInstallBanner'
import { PwaUpdateBanner } from './components/PwaUpdateBanner'
import { IosAddToHomeSheet } from './components/IosAddToHomeSheet'
import { BillingPaywallProvider } from './components/billing/BillingPaywallProvider'
import { BillingBootstrapRunner } from './components/billing/BillingBootstrapRunner'

export default function App() {
  const isLoadingComplete = useCachedResources()
  const colorScheme = useColorScheme()
  useSetNavigationBarColor()

  if (!isLoadingComplete) {
    return null
  }

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <BillingPaywallProvider>
          <SafeAreaProvider>
            <PaperProvider>
              <BillingBootstrapRunner />
              <PwaUpdateBanner />
              <OfflineBanner />
              <Navigation colorScheme={colorScheme} />
              <PwaInstallBanner />
              <IosAddToHomeSheet />
              <StatusBar />
            </PaperProvider>
          </SafeAreaProvider>
        </BillingPaywallProvider>
      </PersistGate>
    </Provider>
  )
}
