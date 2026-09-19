import React, { useState } from 'react'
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
    installGuideKind,
    fromJoinPending,
    copyInstallLink,
  } = usePwaInstall()
  const [copied, setCopied] = useState(false)

  if (Platform.OS !== 'web' || !showHomeInstallCard) {
    return null
  }

  const I = ProductCopy.install
  const needsSafari = installGuideKind === 'ios-chrome' || installGuideKind === 'ios-inapp'
  const isInApp = installGuideKind === 'ios-inapp' || installGuideKind === 'android-inapp'

  let title: string = fromJoinPending ? I.homeTitleJoinPending : I.homeTitle
  let subtitle: string = fromJoinPending ? I.homeSubtitleJoinPending : I.homeSubtitle
  let actionLabel: string = I.installApp

  if (installGuideKind === 'ios-chrome') {
    title = I.homeTitleSafariRequired
    subtitle = I.homeSubtitleSafariRequired
    actionLabel = I.copyLink
  } else if (installGuideKind === 'ios-inapp') {
    title = I.homeTitleIosInApp
    subtitle = I.homeSubtitleIosInApp
    actionLabel = I.copyLink
  } else if (installGuideKind === 'ios-safari') {
    subtitle = I.iosSafariSubtitle
    actionLabel = I.installPraani
  } else if (installGuideKind === 'android-inapp') {
    title = I.androidInAppTitle
    subtitle = I.androidInAppSubtitle
    actionLabel = I.openInChrome
  } else if (isInApp) {
    title = I.inAppTitle
    subtitle = I.inAppSubtitle
    actionLabel = I.openInChrome
  }

  const onAction = async () => {
    if (needsSafari) {
      const ok = await copyInstallLink()
      if (ok) {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      }
      void requestInstall()
      return
    }
    await requestInstall()
  }

  return (
    <View style={styles.card}>
      <View style={styles.glow} pointerEvents="none" />
      <View style={styles.topRow}>
        <View style={styles.iconWrap}>
          <PwaAppIcon size={56} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.eyebrow}>ON YOUR PHONE</Text>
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
          void onAction()
        }}
        accessibilityRole="button"
        accessibilityLabel={`${copied ? I.linkCopied : actionLabel} ${AppConfig.appName}`}
      >
        <Icon name={needsSafari ? 'share-outline' : 'download-outline'} size={18} color="#FFFFFF" />
        <Text style={styles.actionText}>{copied ? I.linkCopied : actionLabel}</Text>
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
