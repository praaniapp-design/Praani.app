import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppConfig } from '../constants/AppConfig'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { useNetworkStatus } from '../hooks/useNetworkStatus'
import { useServiceWorkerUpdate } from '../hooks/useServiceWorkerUpdate'
import { Icon } from './ui/Icon'

export function PwaUpdateBanner() {
  const { updateAvailable, applyUpdate } = useServiceWorkerUpdate()
  const { isOnline } = useNetworkStatus()
  const insets = useSafeAreaInsets()

  if (Platform.OS !== 'web' || !updateAvailable || !isOnline) {
    return null
  }

  return (
    <View style={[styles.wrap, { top: insets.top + 8 }]} pointerEvents="box-none">
      <View style={styles.card}>
        <View style={styles.iconWell}>
          <Icon name="refresh" size={18} color={PraaniTheme.primary} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>Update ready</Text>
          <Text style={styles.subtitle}>
            Refresh {AppConfig.appName} for the latest improvements
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
          onPress={applyUpdate}
          accessibilityRole="button"
          accessibilityLabel="Refresh app"
        >
          <Text style={styles.btnText}>Update</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 1001,
    ...Platform.select({
      web: { boxShadow: '0 8px 24px rgba(220,235,225,0.08)' },
      ios: {
        shadowColor: PraaniTheme.ink,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: PraaniTheme.radius.card,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: PraaniTheme.ink,
    letterSpacing: -0.1,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: PraaniTheme.sub,
  },
  btn: {
    borderRadius: 999,
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 40,
    justifyContent: 'center',
    flexShrink: 0,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#0B1411',
  },
})
