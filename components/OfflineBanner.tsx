import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import YogaTheme from '../constants/YogaTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { useNetworkStatus } from '../hooks/useNetworkStatus'

export function OfflineBanner() {
  const { isOnline } = useNetworkStatus()
  const insets = useSafeAreaInsets()

  if (isOnline) {
    return null
  }

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 4 }]} accessibilityRole="alert">
      <Text style={styles.text}>
        You&apos;re offline — yoga, breathing, and saved sessions still work on this device.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: YogaTheme.warning,
    paddingHorizontal: 14,
    paddingBottom: 8,
    zIndex: 999,
  },
  text: {
    fontFamily: HomeFonts.medium,
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
})
