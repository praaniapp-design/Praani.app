import * as SplashScreen from 'expo-splash-screen'
import * as React from 'react'

/** Hides the native splash once the main app tree has mounted. */
export function SplashHider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    void SplashScreen.hideAsync()
  }, [])

  return <>{children}</>
}
