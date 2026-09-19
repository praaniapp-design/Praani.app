/**
 * Last onboarding step — install Praani on the phone.
 * Copy is short on purpose (low cognitive load, one action, soft continue).
 */
import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { ProductCopy } from '../../constants/ProductCopy'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { Icon } from '../ui/Icon'
import { PwaAppIcon } from '../pwa/PwaAppIcon'

type Props = {
  onDone: () => void
}

export function OnboardingInstallStep({ onDone }: Props): React.ReactElement {
  const {
    isInstalled,
    isIosDevice: ios,
    isInAppBrowser: inApp,
    canPromptInstall,
    promptInstall,
    requestInstall,
    openInSystemBrowser,
    openInstallGuide,
    markJoinInstallPending,
  } = usePwaInstall()

  const I = ProductCopy.install
  const finishedRef = React.useRef(false)

  const finish = React.useCallback(() => {
    if (finishedRef.current) {
      return
    }
    finishedRef.current = true
    onDone()
  }, [onDone])

  React.useEffect(() => {
    if (isInstalled) {
      finish()
    }
  }, [isInstalled, finish])

  const finishWithoutInstall = () => {
    markJoinInstallPending()
    finish()
  }

  const onAdd = async () => {
    if (inApp) {
      await openInSystemBrowser()
      return
    }
    if (canPromptInstall) {
      const accepted = await promptInstall()
      if (accepted) {
        finish()
        return
      }
      finishWithoutInstall()
      return
    }
    if (ios) {
      openInstallGuide()
      return
    }
    await requestInstall()
  }

  const cta = inApp ? (ios ? I.openInSafari : I.openInChrome) : I.onboardingInstallCta

  return (
    <View style={styles.step}>
      <View style={styles.iconWrap}>
        <PwaAppIcon size={64} />
      </View>
      <Text style={styles.title}>{I.onboardingInstallTitle}</Text>
      <Text style={styles.sub}>{I.onboardingInstallSub}</Text>

      {ios && !inApp ? <Text style={styles.iosLine}>{I.onboardingInstallIosLine}</Text> : null}

      <Pressable
        style={({ pressed }) => [styles.ctaWrap, pressed && styles.pressed]}
        onPress={() => {
          void onAdd()
        }}
        accessibilityRole="button"
        accessibilityLabel={cta}
      >
        <LinearGradient
          colors={HomeStudioTheme.playGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.ctaGradient}
        >
          <Icon name="download-outline" size={18} color={HomeStudioTheme.cream} />
          <Text style={styles.ctaText}>{cta}</Text>
        </LinearGradient>
      </Pressable>

      <Pressable
        onPress={finishWithoutInstall}
        style={styles.linkBtn}
        accessibilityRole="button"
        accessibilityLabel={I.onboardingInstallContinue}
      >
        <Text style={styles.linkText}>{I.onboardingInstallContinue}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  step: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 12,
  },
  iconWrap: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    ...PraaniTheme.shadowCard,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    lineHeight: 22,
    color: HomeStudioTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  iosLine: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: HomeStudioTheme.textMuted,
    textAlign: 'center',
    marginBottom: 20,
    maxWidth: 280,
  },
  ctaWrap: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 8,
    ...PraaniTheme.shadowCard,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: HomeStudioTheme.cream,
  },
  linkBtn: { alignItems: 'center', paddingVertical: 16 },
  linkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  pressed: { opacity: 0.9 },
})
