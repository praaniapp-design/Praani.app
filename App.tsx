import 'react-native-gesture-handler'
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
import React from 'react'
import { PersistGate } from 'redux-persist/integration/react'
import { gestureHandlerRootHOC } from 'react-native-gesture-handler'

import { AppBootstrapScreen } from './components/AppBootstrapScreen'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { AppShell } from './components/AppShell'
import useCachedResources from './hooks/useCachedResources'
import { persistor, store } from './redux/store'
import { resetToMainHome } from './utils/navigateToMain'

const App = () => {
  const isLoadingComplete = useCachedResources()

  if (!isLoadingComplete) {
    return <AppBootstrapScreen />
  }

  return (
    <AppErrorBoundary onLeave={() => resetToMainHome()} leaveLabel="Back to Home">
      <Provider store={store}>
        <PersistGate loading={<AppBootstrapScreen />} persistor={persistor}>
          <AppShell />
        </PersistGate>
      </Provider>
    </AppErrorBoundary>
  )
}

export default gestureHandlerRootHOC(App)
