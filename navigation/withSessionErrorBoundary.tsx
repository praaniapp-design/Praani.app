import React from 'react'
import type { ComponentType } from 'react'
import { AppErrorBoundary } from '../components/AppErrorBoundary'

type NavProps = {
  navigation: { goBack: () => void }
}

/**
 * Wraps a session screen so a render crash shows Try again / Go back
 * instead of blanking the entire app.
 */
export function withSessionErrorBoundary<P extends NavProps>(Screen: ComponentType<P>) {
  function SessionScreenWithBoundary(props: P) {
    return (
      <AppErrorBoundary onLeave={() => props.navigation.goBack()} leaveLabel="Leave session">
        <Screen {...props} />
      </AppErrorBoundary>
    )
  }
  SessionScreenWithBoundary.displayName = `withSessionErrorBoundary(${
    Screen.displayName || Screen.name || 'Screen'
  })`
  return SessionScreenWithBoundary
}
