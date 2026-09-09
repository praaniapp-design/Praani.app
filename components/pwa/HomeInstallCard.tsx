import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../../constants/AppConfig'
import { ProductCopy } from '../../constants/ProductCopy'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { PwaAppIcon } from './PwaAppIcon'
import { Icon } from '../ui/Icon'

/** Quiet in-flow Home card — phone/tablet only; every visit until installed. */
export function HomeInstallCard() {
  const {
    showHomeInstallCard,
    dismiss,
    requestInstall,
    isInAppBrowser: inApp,
    isIosDevice: ios,
    fromWhatsAppCampaign,
  } = usePwaInstall()

  if (Platform.OS !== 'web' || !showHomeInstallCard) {
    return null
  }

  const I = ProductCopy.install
  const title = inApp ? I.inAppTitle : I.homeTitle
  const subtitle = inApp
    ? fromWhatsAppCampaign
      ? I.inAppWhatsAppSubtitle
      : I.inAppSubtitle
    : I.homeSubtitle
  const actionLabel = inApp ? (ios ? I.openInSafari : I.openInChrome) : I.installApp

  return (
    <View style={styles.card}>
      <PwaAppIcon size={40} />
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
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
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 6,
    borderRadius: 18,
    backgroundColor: PraaniTheme.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.sub,
    lineHeight: 16,
  },
  action: {
    borderRadius: 999,
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
})
