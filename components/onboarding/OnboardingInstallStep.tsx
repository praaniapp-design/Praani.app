/**
 * First screen for an uninstalled phone browser.
 * Install calls the saved beforeinstallprompt when the browser allows it.
 * Instructions stay in the platform sheet, never on this screen.
 */
import React, { useEffect, useRef, useState } from 'react'
import { Animated, Platform, Pressable, StyleSheet, Text } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { ProductCopy } from '../../constants/ProductCopy'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { PraaniLogo } from '../brand/PraaniLogo'

type Props = {
  onDone: () => void
}

export function OnboardingInstallStep({ onDone }: Props): React.ReactElement {
  const { isInstalled, canPromptInstall, promptInstall, openInstallGuide } = usePwaInstall()
  const I = ProductCopy.install
  const finishedRef = useRef(false)
  const [promptDismissed, setPromptDismissed] = useState(false)
  const fade = useRef(new Animated.Value(0)).current

  const finish = React.useCallback(() => {
    if (finishedRef.current) {
      return
    }
    finishedRef.current = true
    onDone()
  }, [onDone])

  useEffect(() => {
    if (isInstalled) {
      finish()
    }
  }, [isInstalled, finish])

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 420,
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  }, [fade])

  const onInstall = async () => {
    if (canPromptInstall) {
      const accepted = await promptInstall()
      if (accepted) {
        finish()
        return
      }
      setPromptDismissed(true)
      return
    }
    // Browser will not expose a native install prompt. Do not fake one.
    openInstallGuide()
  }

  const showBrowserContinue = !canPromptInstall || promptDismissed

  return (
    <Animated.View style={[styles.step, { opacity: fade }]}>
      <PraaniLogo size={88} style={styles.logo} />
      <Text style={styles.title}>{I.onboardingInstallTitle}</Text>
      <Text style={styles.sub}>{I.onboardingInstallSub}</Text>

      <Pressable
        style={({ pressed }) => [styles.ctaWrap, pressed && styles.pressed]}
        onPress={() => {
          void onInstall()
        }}
        accessibilityRole="button"
        accessibilityLabel={I.onboardingInstallCta}
      >
        <LinearGradient
          colors={HomeStudioTheme.playGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.ctaGradient}
        >
          <Text style={styles.ctaText}>{I.onboardingInstallCta}</Text>
        </LinearGradient>
      </Pressable>

      <Text style={styles.reassure}>{I.onboardingInstallReassurance}</Text>

      {!canPromptInstall ? (
        <Pressable
          onPress={openInstallGuide}
          style={styles.linkBtn}
          accessibilityRole="button"
          accessibilityLabel={I.onboardingInstallHowTo}
        >
          <Text style={styles.linkText}>{I.onboardingInstallHowTo}</Text>
        </Pressable>
      ) : null}

      {showBrowserContinue ? (
        <Pressable
          onPress={finish}
          style={styles.linkBtn}
          accessibilityRole="button"
          accessibilityLabel={I.onboardingInstallContinue}
        >
          <Text style={styles.quiet}>{I.onboardingInstallContinue}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  step: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingTop: 28,
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  logo: { marginBottom: 28 },
  title: {
    fontFamily: DisplayFonts.regular,
    fontSize: 32,
    lineHeight: 38,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    marginBottom: 12,
    textAlign: 'center',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: HomeStudioTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 36,
    maxWidth: 320,
  },
  ctaWrap: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 999,
    overflow: 'hidden',
    ...PraaniTheme.shadowCard,
  },
  ctaGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    letterSpacing: 0.4,
    color: HomeStudioTheme.cream,
  },
  reassure: {
    marginTop: 16,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textMuted,
    textAlign: 'center',
  },
  linkBtn: { alignItems: 'center', paddingVertical: 10 },
  linkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  quiet: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  pressed: { opacity: 0.9 },
})
