/** In-flow Home install nudge — phone/tablet web only; 7-day snooze on dismiss. Evergreen Night. */
import React, { useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../../constants/AppConfig'
import { ProductCopy } from '../../constants/ProductCopy'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { PwaAppIcon } from './PwaAppIcon'
import { Icon } from '../ui/Icon'

const GOLD = '#8A5A12'
const INK = '#10271E'

export function HomeInstallCard() {
  const {
    showHomeInstallCard,
    dismiss,
    requestInstall,
    installGuideKind,
    fromJoinPending,
    copyInstallLink,
    isIosDevice,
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
  let actionLabel: string = isIosDevice ? I.addToHomeScreenCta : I.installApp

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
    actionLabel = I.addToHomeScreenCta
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
    <View style={styles.card} testID="home-install-card">
      <View style={styles.glow} pointerEvents="none" />
      <View style={styles.topRow}>
        <View style={styles.iconWrap}>
          <PwaAppIcon size={52} />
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
          testID="home-install-dismiss"
        >
          <Icon name="close" size={18} color={INK} />
        </Pressable>
      </View>
      <Pressable
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        onPress={() => {
          void onAction()
        }}
        accessibilityRole="button"
        accessibilityLabel={`${copied ? I.linkCopied : actionLabel} ${AppConfig.appName}`}
        testID="home-install-cta"
      >
        <Icon name={needsSafari ? 'share-outline' : 'download-outline'} size={18} color="#FFFFFF" />
        <Text style={styles.actionText}>{copied ? I.linkCopied : actionLabel}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginTop: 4,
    marginBottom: 4,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#EDF2ED',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(168,112,28,0.38)',
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 22px 50px rgba(16,48,36,0.1), inset 0 1px 0 rgba(16,48,36,0.06)',
        } as object)
      : {}),
  },
  glow: {
    position: 'absolute',
    top: -50,
    right: -20,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(16,48,36,0.08)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(16,48,36,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(168,112,28,0.28)',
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
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.6,
    color: GOLD,
  },
  title: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 20,
    lineHeight: 25,
    color: INK,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13.5,
    lineHeight: 18,
    color: 'rgba(16,48,36,0.72)',
  },
  action: {
    alignSelf: 'stretch',
    borderRadius: 999,
    backgroundColor: GOLD,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(135deg,#8A5A12 0%,#8A5A12 55%,#8A5A12 100%)',
        } as object)
      : {}),
  },
  actionText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    color: '#FFFFFF',
  },
  close: {
    width: 36,
    height: 36,
    marginRight: -4,
    marginTop: -2,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,48,36,0.08)',
  },
  pressed: {
    opacity: 0.88,
  },
})
