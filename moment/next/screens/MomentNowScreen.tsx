/** "I need a minute now" — the Moment Button destination. Three taps or fewer from Home to a playing reset. */
import { useNavigation } from '@react-navigation/native'
import React, { useEffect } from 'react'
import { View } from 'react-native'
import { BackLink } from '../../../components/common/BackLink'
import { Screen } from '../../../components/ds'
import { goBackOrHome } from '../../../utils/navigateToMain'
import { MomentNowFlow, warmMomentTracks } from '../components/MomentNowFlow'

export default function MomentNowScreen(): React.ReactElement {
  const navigation = useNavigation()
  useEffect(() => warmMomentTracks(), [])
  const close = () => goBackOrHome(navigation as never)
  return (
    <View style={{ flex: 1 }} testID="moment-now-screen">
      <Screen bottomInset={48}>
        <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <BackLink label="Close" onPress={close} />
          <MomentNowFlow
            onClose={close}
            onHelp={() =>
              (navigation as never as { navigate: (r: string) => void }).navigate('GetHelp')
            }
          />
        </View>
      </Screen>
    </View>
  )
}
