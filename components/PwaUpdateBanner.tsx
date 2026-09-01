import React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppConfig } from '../constants/AppConfig'
import { HabitTheme } from '../constants/HabitTheme'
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
    <View style={[styles.wrap, { top: insets.top + 10 }]} pointerEvents="box-none">
      <LinearGradient
        colors={['rgba(14, 42, 36, 0.96)', 'rgba(11, 20, 18, 0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.iconWell}>
          <Icon name="refresh" size={18} color={HabitTheme.accent} />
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
          <LinearGradient
            colors={['#1E6B57', '#0E2A24']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.btnGradient}
          >
            <Icon name="shield-checkmark-outline" size={13} color="#FBF6EC" />
            <Text style={styles.btnText}>Update</Text>
          </LinearGradient>
        </Pressable>
      </LinearGradient>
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
      ios: {
        shadowColor: HabitTheme.text,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
      },
      android: { elevation: 8 },
      web: {
        boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
      },
      default: {},
    }),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
  },
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: HabitTheme.accentSoft,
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
    color: HabitTheme.text,
    letterSpacing: -0.1,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: HabitTheme.textMuted,
  },
  btn: {
    borderRadius: 999,
    overflow: 'hidden',
    flexShrink: 0,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(122, 240, 243, 0.35)',
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#FBF6EC',
  },
})
