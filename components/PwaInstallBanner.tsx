import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppConfig } from '../constants/AppConfig'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { tabBarFloatingBottomInset } from '../constants/TabTheme'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { PwaAppIcon } from './pwa/PwaAppIcon'
import { Icon } from './ui/Icon'

export function PwaInstallBanner() {
  const { showInstallBanner, isInAppBrowser: inApp, dismiss, requestInstall } = usePwaInstall()
  const insets = useSafeAreaInsets()
  const bottom = tabBarFloatingBottomInset(insets, 12)

  if (Platform.OS !== 'web' || !showInstallBanner) {
    return null
  }

  const actionLabel = inApp ? 'Open' : 'Install'

  return (
    <View style={[styles.wrap, { bottom }]} pointerEvents="box-none">
      <View style={styles.card}>
        <PwaAppIcon size={40} />
        <View style={styles.copy}>
          <Text style={styles.title}>{AppConfig.appName}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          onPress={() => {
            void requestInstall()
          }}
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel} ${AppConfig.appName}`}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
          onPress={() => {
            void dismiss()
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
        >
          <Icon name="close" size={18} color={PraaniTheme.sub} />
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
    zIndex: 1000,
    maxWidth: 420,
    alignSelf: 'center',
    width: '100%',
    ...Platform.select({
      web: { boxShadow: '0 12px 40px rgba(26, 43, 37, 0.12)' },
      default: {},
    }),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 8,
    borderRadius: 20,
    backgroundColor: PraaniTheme.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      },
      default: {},
    }),
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  action: {
    borderRadius: 999,
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    minWidth: 72,
    alignItems: 'center',
  },
  actionText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
})
