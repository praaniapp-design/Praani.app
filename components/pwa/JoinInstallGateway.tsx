/**
 * Dedicated install gateway UI for /join (WhatsApp Smart Install Link).
 */
import React, { useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppConfig } from '../../constants/AppConfig'
import { ProductCopy } from '../../constants/ProductCopy'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { logEvent } from '../../utils/analytics'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { PwaAppIcon } from './PwaAppIcon'

type Props = {
  onContinue: () => void
  onInstalled: () => void
}

type Step = { n: string; icon: IconName; label: string; detail: string }

function stepsForKind(kind: string): Step[] {
  const I = ProductCopy.install
  if (kind === 'ios-safari') {
    return [
      { n: '1', icon: 'share-outline', label: I.stepShare, detail: I.stepShareDetail },
      { n: '2', icon: 'add', label: I.addToHomeScreen, detail: I.stepAddDetail },
    ]
  }
  if (kind === 'ios-chrome') {
    return [
      { n: '1', icon: 'share-outline', label: I.stepCopyLink, detail: I.stepCopyLinkDetail },
      {
        n: '2',
        icon: 'share-outline',
        label: I.stepOpenSafariShare,
        detail: I.stepOpenSafariShareDetail,
      },
    ]
  }
  if (kind === 'ios-inapp') {
    return [
      {
        n: '1',
        icon: 'apps-outline',
        label: I.stepWhatsAppSafari,
        detail: I.stepWhatsAppSafariDetail,
      },
      { n: '2', icon: 'add', label: I.addToHomeScreen, detail: I.stepAddDetail },
    ]
  }
  return []
}

export function JoinInstallGateway({ onContinue, onInstalled }: Props): React.ReactElement {
  const {
    isPhoneOrTablet,
    installGuideKind,
    canPromptInstall,
    requestInstall,
    openInSystemBrowser,
    promptInstall,
    copyInstallLink,
  } = usePwaInstall()
  const [copied, setCopied] = useState(false)

  const I = ProductCopy.install
  const desktop = Platform.OS === 'web' && !isPhoneOrTablet
  const kind = installGuideKind
  const needsCopy = kind === 'ios-chrome' || kind === 'ios-inapp'
  const steps = stepsForKind(kind)

  const onPrimary = async () => {
    void logEvent('join_install_tap')
    if (kind === 'android-inapp') {
      await openInSystemBrowser()
      return
    }
    if (needsCopy) {
      const ok = await copyInstallLink()
      if (ok) {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      }
      await requestInstall()
      return
    }
    if (canPromptInstall) {
      const accepted = await promptInstall()
      if (accepted) {
        onInstalled()
        return
      }
      void logEvent('join_install_dismissed')
      onContinue()
      return
    }
    await requestInstall()
  }

  let primaryLabel: string = I.installPraani
  if (desktop) {
    primaryLabel = I.joinOpenApp
  } else if (kind === 'android-inapp') {
    primaryLabel = I.openInChrome
  } else if (needsCopy) {
    primaryLabel = copied ? I.linkCopied : I.copyLink
  }

  let subtitle: string = I.joinSubtitle
  if (desktop) {
    subtitle = I.joinDesktopHint
  } else if (kind === 'ios-safari') {
    subtitle = I.joinIosHint
  } else if (kind === 'ios-chrome') {
    subtitle = I.joinIosChromeHint
  } else if (kind === 'ios-inapp') {
    subtitle = I.joinIosInAppHint
  } else if (kind === 'android-inapp') {
    subtitle = I.joinInAppHint
  } else if (!canPromptInstall) {
    subtitle = `${I.joinSubtitle} ${I.joinPreparing}`
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[HomeStudioTheme.accentWash, HomeStudioTheme.canvas, HomeStudioTheme.canvas]}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.inner}>
          <View style={styles.iconWrap}>
            <PwaAppIcon size={72} />
          </View>
          <Text style={styles.eyebrow}>{I.joinEyebrow}</Text>
          <Text style={styles.title}>{I.joinTitle}</Text>
          <Text style={styles.sub}>{subtitle}</Text>

          {steps.length > 0 && !desktop ? (
            <View style={styles.steps}>
              {steps.map((s) => (
                <View key={s.n} style={styles.stepRow}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepN}>{s.n}</Text>
                  </View>
                  <View style={styles.stepCopy}>
                    <View style={styles.stepLabelRow}>
                      <Icon name={s.icon} size={16} color={HomeStudioTheme.forest} />
                      <Text style={styles.stepLabel}>{s.label}</Text>
                    </View>
                    <Text style={styles.stepDetail}>{s.detail}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {!desktop ? (
            <Pressable
              style={({ pressed }) => [styles.primaryWrap, pressed && styles.pressed]}
              onPress={() => {
                void onPrimary()
              }}
              accessibilityRole="button"
              accessibilityLabel={primaryLabel}
            >
              <LinearGradient
                colors={HomeStudioTheme.playGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryGradient}
              >
                <Icon
                  name={needsCopy || kind === 'android-inapp' ? 'apps-outline' : 'download-outline'}
                  size={18}
                  color={HomeStudioTheme.cream}
                />
                <Text style={styles.primaryText}>{primaryLabel}</Text>
              </LinearGradient>
            </Pressable>
          ) : (
            <Pressable
              style={({ pressed }) => [styles.primaryWrap, pressed && styles.pressed]}
              onPress={onContinue}
              accessibilityRole="button"
              accessibilityLabel={I.joinOpenApp}
            >
              <LinearGradient
                colors={HomeStudioTheme.playGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryGradient}
              >
                <Text style={styles.primaryText}>{I.joinOpenApp}</Text>
              </LinearGradient>
            </Pressable>
          )}

          {!desktop ? (
            <Pressable
              style={styles.secondary}
              onPress={onContinue}
              accessibilityRole="button"
              accessibilityLabel={I.joinContinue}
            >
              <Text style={styles.secondaryText}>{I.joinContinue}</Text>
            </Pressable>
          ) : null}

          {kind === 'android' && !canPromptInstall && !desktop ? (
            <Text style={styles.hint}>{I.androidGuideSubtitle}</Text>
          ) : null}

          <Text style={styles.brand}>{AppConfig.appName}</Text>
        </View>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: HomeStudioTheme.canvas,
  },
  safe: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 24,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    alignSelf: 'center',
    marginBottom: 20,
    borderRadius: 22,
    overflow: 'hidden',
    ...PraaniTheme.shadowCard,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: PraaniTheme.primary,
    textAlign: 'center',
    marginBottom: 10,
  },
  title: {
    fontFamily: DisplayFonts.regular,
    fontSize: 30,
    lineHeight: 36,
    color: HomeStudioTheme.ink,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: HomeStudioTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  steps: {
    gap: 12,
    marginBottom: 24,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    backgroundColor: HomeStudioTheme.cream,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepN: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HomeStudioTheme.forest,
  },
  stepCopy: {
    flex: 1,
    gap: 4,
  },
  stepLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.ink,
  },
  stepDetail: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 18,
    color: HomeStudioTheme.textSecondary,
  },
  primaryWrap: {
    borderRadius: PraaniTheme.radius.button,
    overflow: 'hidden',
    marginBottom: 8,
  },
  primaryGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: PraaniTheme.radius.button,
  },
  primaryText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: HomeStudioTheme.cream,
  },
  secondary: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  secondaryText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
  },
  hint: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 16,
    color: HomeStudioTheme.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  brand: {
    marginTop: 28,
    fontFamily: DisplayFonts.semiBold,
    fontSize: 18,
    color: HomeStudioTheme.forest,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
})
