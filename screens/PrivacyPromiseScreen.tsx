/** You → Privacy: the same promise shown in onboarding. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PrivacyPromise } from '../components/privacy/PrivacyPromise'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { goBackOrHome } from '../utils/navigateToMain'

export default function PrivacyPromiseScreen(): React.ReactElement {
  const navigation = useNavigation()
  const insets = useSafeAreaInsets()
  return (
    <View style={s.root} testID="privacy-screen">
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 24,
        }}
      >
        <Pressable
          onPress={() => goBackOrHome(navigation as never)}
          style={s.back}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={s.backT}>‹ You</Text>
        </Pressable>
        <View style={{ marginTop: 28 }}>
          <PrivacyPromise ink={HomeStudioTheme.ink} muted="#556B63" />
        </View>
      </ScrollView>
    </View>
  )
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: HomeStudioTheme.canvas },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  backT: { color: '#9DB0A6', fontFamily: 'Inter_500Medium', fontSize: 14 },
})
