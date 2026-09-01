import React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { HabitTheme } from '../constants/HabitTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { tabBarFloatingBottomInset } from '../constants/TabTheme'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Icon } from './ui/Icon'

export function PwaInstallBanner() {
  const { showAndroidBanner, dismiss, requestInstall } = usePwaInstall()
  const insets = useSafeAreaInsets()
  const bottom = tabBarFloatingBottomInset(insets, 12)

  if (Platform.OS !== 'web' || !showAndroidBanner) {
    return null
  }

  const onInstall = () => {
    void requestInstall()
  }

  return (
    <View style={[styles.wrap, { bottom }]}>
      <LinearGradient
        colors={['rgba(14, 42, 36, 0.98)', 'rgba(11, 20, 18, 0.99)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.iconWell}>
          <Icon name="download-outline" size={20} color={HabitTheme.accent} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>Add to Home Screen</Text>
          <Text style={styles.body}>Open it like an app. Faster launch, full screen.</Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
            onPress={onInstall}
            accessibilityRole="button"
            accessibilityLabel="Add Praani to home screen"
          >
            <LinearGradient
              colors={[HabitTheme.accent, 'rgba(30, 107, 87, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryGradient}
            >
              <Text style={styles.primaryText}>Add</Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={dismiss}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Dismiss install prompt"
          >
            <Text style={styles.secondaryText}>Not now</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 1000,
    ...Platform.select({
      web: { boxShadow: '0 12px 32px rgba(0,0,0,0.45)' },
      default: {},
    }),
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    padding: 16,
    gap: 12,
  },
  iconWell: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 16,
    left: 16,
  },
  copy: {
    paddingLeft: 56,
    gap: 4,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: HabitTheme.textMuted,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  primaryBtn: {
    borderRadius: 999,
    overflow: 'hidden',
    flex: 1,
  },
  btnPressed: {
    opacity: 0.92,
  },
  primaryGradient: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 999,
  },
  primaryText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#12241F',
  },
  secondaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  secondaryText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.textMuted,
  },
})
