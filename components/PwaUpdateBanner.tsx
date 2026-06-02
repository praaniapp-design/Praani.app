import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppConfig } from '../constants/AppConfig'
import { HomeFonts } from '../constants/HomeTypography'
import YogaTheme from '../constants/YogaTheme'
import { useServiceWorkerUpdate } from '../hooks/useServiceWorkerUpdate'

export function PwaUpdateBanner() {
  const { updateAvailable, applyUpdate } = useServiceWorkerUpdate()
  const insets = useSafeAreaInsets()

  if (Platform.OS !== 'web' || !updateAvailable) {
    return null
  }

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 10 }]}>
      <Text style={styles.text}>A new version of {AppConfig.appName} is ready.</Text>
      <Pressable
        style={styles.btn}
        onPress={applyUpdate}
        accessibilityRole="button"
        accessibilityLabel="Update app"
      >
        <Text style={styles.btnText}>Update</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1001,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: YogaTheme.text,
    paddingHorizontal: 14,
    paddingBottom: 10,
    gap: 12,
  },
  text: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    color: '#FFFFFF',
    fontSize: 13,
  },
  btn: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    color: '#FFFFFF',
    fontSize: 13,
  },
})
