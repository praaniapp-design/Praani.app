import React from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNetworkStatus } from '../hooks/useNetworkStatus'

export function OfflineBanner() {
  const { isOnline } = useNetworkStatus()
  const insets = useSafeAreaInsets()

  if (Platform.OS !== 'web' || isOnline) {
    return null
  }

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 4 }]}>
      <Text style={styles.text}>
        You&apos;re offline — yoga, breathing, and saved sessions still work.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#5c4d3a',
    paddingHorizontal: 14,
    paddingBottom: 8,
    zIndex: 999,
  },
  text: {
    color: '#fff',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
})
