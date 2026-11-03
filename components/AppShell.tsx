import { StatusBar } from 'expo-status-bar'
import React from 'react'
import { Provider as PaperProvider } from 'react-native-paper'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import useColorScheme from '../hooks/useColorScheme'
import { useNotificationBootstrap } from '../hooks/useNotificationBootstrap'
import useSetNavigationBarColor from '../hooks/useSetNavigationBarColor'
import Navigation from '../navigation'
import { installErrorHook } from '../services/monitoring/errorHook'
import { BillingBootstrapRunner } from './billing/BillingBootstrapRunner'
import { BillingPaywallProvider } from './billing/BillingPaywallProvider'
import { ReminderMobilePrompt } from './auth/ReminderMobileScreen'
import { SessionRecoveryModal } from './billing/SessionRecoveryModal'
import { IosAddToHomeSheet } from './IosAddToHomeSheet'
import { OfflineBanner } from './OfflineBanner'
import { PwaUpdateBanner } from './PwaUpdateBanner'
import { SplashHider } from './SplashHider'
import { PwaInstallProvider } from '../hooks/usePwaInstall'

function NotificationBootstrap() {
  useNotificationBootstrap()
  React.useEffect(() => installErrorHook(), [])
  return null
}

export function AppShell() {
  const colorScheme = useColorScheme()
  useSetNavigationBarColor()

  return (
    <SplashHider>
      <BillingPaywallProvider>
        <SafeAreaProvider>
          <PaperProvider>
            <PwaInstallProvider>
              <NotificationBootstrap />
              <BillingBootstrapRunner />
              <PwaUpdateBanner />
              <OfflineBanner />
              <Navigation colorScheme={colorScheme} />
              <IosAddToHomeSheet />
              <SessionRecoveryModal />
              <ReminderMobilePrompt />
            </PwaInstallProvider>
            <StatusBar style="light" />
          </PaperProvider>
        </SafeAreaProvider>
      </BillingPaywallProvider>
    </SplashHider>
  )
}
