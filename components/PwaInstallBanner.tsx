import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { tabBarFloatingBottomInset } from '../constants/TabTheme'
import { usePwaInstall } from '../hooks/usePwaInstall'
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
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.iconWell}>
            <Icon name="download-outline" size={20} color={PraaniTheme.primary} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>Add to Home Screen</Text>
            <Text style={styles.body}>Open it like an app. Faster launch, full screen.</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
            onPress={onInstall}
            accessibilityRole="button"
            accessibilityLabel="Add Praani to home screen"
          >
            <Text style={styles.primaryText}>Add</Text>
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
      </View>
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
      web: { boxShadow: '0 8px 24px rgba(26, 43, 37, 0.08)' },
      default: {},
    }),
  },
  card: {
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    padding: 16,
    gap: 12,
    ...PraaniTheme.shadowCard,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconWell: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: PraaniTheme.primary,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnPressed: {
    opacity: 0.92,
  },
  primaryText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  secondaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  secondaryText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
  },
})
