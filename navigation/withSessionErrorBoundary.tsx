import React from 'react'
import type { ComponentType } from 'react'
import { AppErrorBoundary } from '../components/AppErrorBoundary'
import { resetToMainHome } from '../utils/navigateToMain'

type NavProps = {
  navigation?: { dispatch?: unknown }
}

/**
 * Wraps a session screen so a render crash shows Try again / Go back
 * instead of blanking the entire app.
 */
export function withSessionErrorBoundary<P extends object>(Screen: ComponentType<P>) {
  function SessionScreenWithBoundary(props: P) {
    const navigation = (props as NavProps).navigation
    return (
      <AppErrorBoundary
        onLeave={() => resetToMainHome(navigation as never)}
        leaveLabel="Leave session"
      >
        <Screen {...props} />
      </AppErrorBoundary>
    )
  }
  SessionScreenWithBoundary.displayName = `withSessionErrorBoundary(${
    Screen.displayName || Screen.name || 'Screen'
  })`
  return SessionScreenWithBoundary
}
