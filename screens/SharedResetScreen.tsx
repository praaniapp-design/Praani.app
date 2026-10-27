/** Deep link target for /r/<id>: opens one free reset, or says plainly that it is not available. */
import { useNavigation, useRoute } from '@react-navigation/native'
import React from 'react'
import { View } from 'react-native'
import { Button, Screen, Text } from '../components/ds'
import { isShareableReset } from '../services/share/resetLink'
import { goBackOrHome } from '../utils/navigateToMain'

export default function SharedResetScreen(): React.ReactElement {
  const navigation = useNavigation()
  const route = useRoute()
  const trackId = String((route.params as { trackId?: string } | undefined)?.trackId ?? '')
  const ok = isShareableReset(trackId)

  React.useEffect(() => {
    if (ok) {
      ;(navigation as never as { replace: (n: string, p: object) => void }).replace('MomentHome', {
        trackId,
      })
    }
  }, [ok, trackId, navigation])

  if (ok) {
    return <View style={{ flex: 1 }} testID="shared-reset-opening" />
  }
  return (
    <View style={{ flex: 1 }} testID="shared-reset-unavailable">
      <Screen>
        <Text variant="title" style={{ marginTop: 48 }}>
          This reset is not available
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
          The link may be old, or the reset is part of membership. You can still open Praani and try
          today's free reset.
        </Text>
        <Button
          label="Open Praani"
          onPress={() => goBackOrHome(navigation as never)}
          style={{ marginTop: 24 }}
        />
      </Screen>
    </View>
  )
}
