import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../../constants/AppConfig'
import { ProductCopy } from '../../constants/ProductCopy'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { PwaAppIcon } from './PwaAppIcon'
import { Icon } from '../ui/Icon'

/** In-flow Home install nudge — phone/tablet only; every visit until installed. */
export function HomeInstallCard() {
  const {
    showHomeInstallCard,
    dismiss,
    requestInstall,
    isInAppBrowser: inApp,
    isIosDevice: ios,
    fromWhatsAppCampaign,
    fromJoinPending,
  } = usePwaInstall()

  if (Platform.OS !== 'web' || !showHomeInstallCard) {
    return null
  }

  const I = ProductCopy.install
  const title = inApp ? I.inAppTitle : fromJoinPending ? I.homeTitleJoinPending : I.homeTitle
  const subtitle = inApp
    ? fromWhatsAppCampaign
      ? I.inAppWhatsAppSubtitle
      : I.inAppSubtitle
    : fromJoinPending
    ? I.homeSubtitleJoinPending
    : I.homeSubtitle
  const actionLabel = inApp ? (ios ? I.openInSafari : I.openInChrome) : I.installApp

  return (
    <View style={styles.card}>
      <View style={styles.glow} pointerEvents="none" />
      <View style={styles.topRow}>
        <View style={styles.iconWrap}>
          <PwaAppIcon size={56} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.eyebrow}>HOME SCREEN</Text>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <Pressable
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
          onPress={() => {
            void dismiss()
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
        >
          <Icon name="close" size={20} color={PraaniTheme.sub} />
        </Pressable>
      </View>
      <Pressable
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        onPress={() => {
          void requestInstall()
        }}
        accessibilityRole="button"
        accessibilityLabel={`${actionLabel} ${AppConfig.appName}`}
      >
        <Icon name="download-outline" size={18} color="#FFFFFF" />
        <Text style={styles.actionText}>{actionLabel}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderRadius: 24,
    backgroundColor: PraaniTheme.primary,
    overflow: 'hidden',
    ...Platform.select({
      web: {
        boxShadow: '0 14px 36px rgba(46, 94, 78, 0.28)',
      },
      default: {
        elevation: 6,
      },
    }),
  },
  glow: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,251,246,0.16)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: HomeStudioTheme.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
    paddingTop: 2,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: 'rgba(255,251,246,0.72)',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 20,
    lineHeight: 24,
    color: '#FFFBF6',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255,251,246,0.88)',
  },
  action: {
    alignSelf: 'stretch',
    borderRadius: 16,
    backgroundColor: HomeStudioTheme.canvas,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: PraaniTheme.primary,
  },
  close: {
    width: 40,
    height: 40,
    marginRight: -6,
    marginTop: -4,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,251,246,0.12)',
  },
  pressed: {
    opacity: 0.88,
  },
})
