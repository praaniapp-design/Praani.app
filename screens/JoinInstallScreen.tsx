import React, { useCallback, useEffect } from 'react'
import { clearPendingEntryPath } from '../utils/pendingEntryPath'
import type { StackNavigationProp } from '@react-navigation/stack'
import { JoinInstallGateway } from '../components/pwa/JoinInstallGateway'
import { usePwaInstall } from '../hooks/usePwaInstall'
import type { MainStackParamList } from '../types'
import { logEvent } from '../utils/analytics'
import { navigateToMain } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'JoinInstall'>
}

export default function JoinInstallScreen({ navigation }: Props): React.ReactElement {
  const { isInstalled, markJoinInstallPending } = usePwaInstall()

  const goHome = useCallback(() => {
    navigateToMain(navigation)
  }, [navigation])

  useEffect(() => {
    clearPendingEntryPath('/join')
  }, [])

  useEffect(() => {
    void logEvent('join_view')
  }, [])

  useEffect(() => {
    if (isInstalled) {
      goHome()
    }
  }, [isInstalled, goHome])

  const onContinue = useCallback(() => {
    void logEvent('join_continue')
    markJoinInstallPending()
    goHome()
  }, [goHome, markJoinInstallPending])

  const onInstalled = useCallback(() => {
    void logEvent('join_install_accepted')
    goHome()
  }, [goHome])

  return <JoinInstallGateway onContinue={onContinue} onInstalled={onInstalled} />
}
