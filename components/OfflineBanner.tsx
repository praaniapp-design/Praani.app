import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { useNetworkStatus } from '../hooks/useNetworkStatus'

export function OfflineBanner() {
  const { isOnline } = useNetworkStatus()
  const insets = useSafeAreaInsets()

  if (isOnline) {
    return null
  }

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 6 }]} accessibilityRole="alert">
      <Text style={styles.text}>
        You're offline — yoga, breathing, and saved sessions still work on this device.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: PraaniTheme.ink,
    paddingHorizontal: 16,
    paddingBottom: 10,
    zIndex: 999,
  },
  text: {
    fontFamily: HomeFonts.medium,
    color: '#FFF8EF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    letterSpacing: -0.1,
  },
})
