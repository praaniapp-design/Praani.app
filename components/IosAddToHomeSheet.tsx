import React, { useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../constants/AppConfig'
import { ProductCopy } from '../constants/ProductCopy'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import type { PwaInstallGuideKind } from '../hooks/usePwaInstall'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { PwaAppIcon } from './pwa/PwaAppIcon'
import { Icon } from './ui/Icon'
import type { IconName } from './ui/Icon'

type Step = {
  n: string
  icon: IconName
  label: string
  detail: string
}

/** Share glyph doubles as copy-link affordance (no dedicated copy icon in set). */
const COPY_ICON = 'share-outline' as IconName

function stepsFor(kind: PwaInstallGuideKind): Step[] {
  const I = ProductCopy.install
  switch (kind) {
    case 'ios-safari':
      return [
        { n: '1', icon: 'share-outline', label: I.stepShare, detail: I.stepShareDetail },
        { n: '2', icon: 'add', label: I.addToHomeScreen, detail: I.stepAddDetail },
      ]
    case 'ios-chrome':
      return [
        { n: '1', icon: COPY_ICON, label: I.stepCopyLink, detail: I.stepCopyLinkDetail },
        {
          n: '2',
          icon: 'share-outline',
          label: I.stepOpenSafariShare,
          detail: I.stepOpenSafariShareDetail,
        },
      ]
    case 'ios-inapp':
      return [
        {
          n: '1',
          icon: 'apps-outline',
          label: I.stepWhatsAppSafari,
          detail: I.stepWhatsAppSafariDetail,
        },
        { n: '2', icon: 'add', label: I.addToHomeScreen, detail: I.stepAddDetail },
      ]
    case 'android-inapp':
      return [
        {
          n: '1',
          icon: 'apps-outline',
          label: I.openInChrome,
          detail: I.androidInAppSubtitle,
        },
        {
          n: '2',
          icon: 'download-outline',
          label: I.installApp,
          detail: I.stepInstallDetail,
        },
      ]
    case 'android':
    case 'native':
      return [
        { n: '1', icon: 'apps-outline', label: I.stepMenu, detail: I.stepMenuDetail },
        {
          n: '2',
          icon: 'download-outline',
          label: I.installApp,
          detail: I.stepInstallDetail,
        },
      ]
    default:
      return []
  }
}

function titleFor(kind: PwaInstallGuideKind): string {
  const I = ProductCopy.install
  switch (kind) {
    case 'ios-safari':
      return I.iosSafariTitle
    case 'ios-chrome':
      return I.iosChromeTitle
    case 'ios-inapp':
      return I.iosInAppTitle
    case 'android-inapp':
      return I.androidInAppTitle
    case 'android':
    case 'native':
      return I.androidGuideTitle
    default:
      return I.iosGuideTitle
  }
}

function subtitleFor(kind: PwaInstallGuideKind): string {
  const I = ProductCopy.install
  switch (kind) {
    case 'ios-safari':
      return I.iosSafariSubtitle
    case 'ios-chrome':
      return I.iosChromeSubtitle
    case 'ios-inapp':
      return I.iosInAppSubtitle
    case 'android-inapp':
      return I.androidInAppSubtitle
    case 'android':
    case 'native':
      return I.androidGuideSubtitle
    default:
      return I.iosGuideSubtitle
  }
}

function needsCopyLink(kind: PwaInstallGuideKind): boolean {
  return kind === 'ios-chrome' || kind === 'ios-inapp'
}

export function IosAddToHomeSheet() {
  const {
    showInstallGuide,
    installGuideKind,
    closeInstallSheet,
    dismiss,
    copyInstallLink,
    openInSystemBrowser,
  } = usePwaInstall()
  const [copied, setCopied] = useState(false)

  if (Platform.OS !== 'web' || !showInstallGuide || installGuideKind === 'hidden') {
    return null
  }

  const steps = stepsFor(installGuideKind)
  const I = ProductCopy.install
  const showCopy = needsCopyLink(installGuideKind)

  const onCopy = async () => {
    const ok = await copyInstallLink()
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable
        style={styles.backdrop}
        onPress={closeInstallSheet}
        accessibilityRole="button"
        accessibilityLabel="Close"
      />
      <View style={styles.sheet} accessibilityViewIsModal>
        <View style={styles.handle} />
        <PwaAppIcon size={72} style={styles.icon} />
        <Text style={styles.appName}>{AppConfig.appName}</Text>
        <Text style={styles.title}>{titleFor(installGuideKind)}</Text>
        <Text style={styles.subtitle}>{subtitleFor(installGuideKind)}</Text>

        <View style={styles.steps}>
          {steps.map((step) => (
            <View key={step.n} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{step.n}</Text>
              </View>
              <View style={styles.stepIcon}>
                <Icon name={step.icon} size={18} color={PraaniTheme.primary} />
              </View>
              <View style={styles.stepCopy}>
                <Text style={styles.stepLabel}>{step.label}</Text>
                <Text style={styles.stepDetail}>{step.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {showCopy ? (
          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={() => {
              void onCopy()
            }}
            accessibilityRole="button"
            accessibilityLabel={I.copyLink}
          >
            <Text style={styles.btnText}>{copied ? I.linkCopied : I.copyLink}</Text>
          </Pressable>
        ) : installGuideKind === 'android-inapp' ? (
          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={() => {
              void openInSystemBrowser()
            }}
            accessibilityRole="button"
            accessibilityLabel={I.openInChrome}
          >
            <Text style={styles.btnText}>{I.openInChrome}</Text>
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={closeInstallSheet}
            accessibilityRole="button"
            accessibilityLabel={I.gotIt}
          >
            <Text style={styles.btnText}>{I.gotIt}</Text>
          </Pressable>
        )}
        <Pressable
          style={({ pressed }) => [styles.linkBtn, pressed && styles.btnPressed]}
          onPress={() => {
            void dismiss()
          }}
          accessibilityRole="button"
          accessibilityLabel={I.notNow}
        >
          <Text style={styles.linkText}>{I.notNow}</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2000,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 43, 37, 0.45)',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: HomeStudioTheme.canvas,
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    zIndex: 1,
    ...Platform.select({
      web: {
        boxShadow: '0 -12px 40px rgba(26, 43, 37, 0.18)',
      },
      default: {
        elevation: 12,
      },
    }),
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: PraaniTheme.border,
    marginBottom: 18,
  },
  icon: {
    marginBottom: 10,
  },
  appName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 24,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    textAlign: 'center',
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  steps: {
    alignSelf: 'stretch',
    gap: 12,
    marginBottom: 22,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: PraaniTheme.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: PraaniTheme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  stepIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: HomeStudioTheme.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  stepLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  stepDetail: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: PraaniTheme.sub,
  },
  btn: {
    alignSelf: 'stretch',
    borderRadius: 16,
    backgroundColor: PraaniTheme.primary,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnPressed: {
    opacity: 0.92,
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  linkBtn: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
})
