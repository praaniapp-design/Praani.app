import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../constants/AppConfig'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import type { PwaInstallGuideKind } from '../hooks/usePwaInstall'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { Icon } from './ui/Icon'

function guideTitle(kind: PwaInstallGuideKind): string {
  switch (kind) {
    case 'in-app':
      return 'Open in your browser'
    case 'android':
      return `Install ${AppConfig.appName}`
    default:
      return `Add ${AppConfig.appName} to Home Screen`
  }
}

function guideSteps(kind: PwaInstallGuideKind): string[] {
  switch (kind) {
    case 'in-app':
      return [
        'Tap the menu (⋯) and choose "Open in browser" or "Open in Safari".',
        'In Chrome or Safari, use Install app or Add to Home Screen.',
        `${AppConfig.appName} will open full screen like a native app.`,
      ]
    case 'android':
      return [
        'Tap the menu (⋮) in the top-right of Chrome.',
        'Tap "Install app" or "Add to Home screen".',
        'Confirm — the app icon appears on your home screen.',
      ]
    default:
      return [
        'Tap the Share button (square with arrow up) at the bottom of Safari.',
        'Scroll and tap "Add to Home Screen".',
        'Tap Add — the app opens full screen from your home screen.',
      ]
  }
}

export function IosAddToHomeSheet() {
  const { showInstallGuide, installGuideKind, dismiss, closeInstallSheet, showIosCoachmark } =
    usePwaInstall()

  if (Platform.OS !== 'web' || !showInstallGuide) {
    return null
  }

  const steps = guideSteps(installGuideKind)
  const onClose = showIosCoachmark ? dismiss : closeInstallSheet

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.sheetWrap} onStartShouldSetResponder={() => true}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.iconWell}>
              <Icon name="download-outline" size={22} color={PraaniTheme.primary} />
            </View>
            <Text style={styles.title}>{guideTitle(installGuideKind)}</Text>
            <Text style={styles.lead}>
              {installGuideKind === 'in-app'
                ? 'WhatsApp and Instagram browsers cannot install. Open in Chrome or Safari first.'
                : 'Open it like an app — faster launch, full screen, no browser bar.'}
            </Text>
            {steps.map((step, i) => (
              <View key={step} style={styles.stepRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepNum}>{i + 1}</Text>
                </View>
                <Text style={styles.step}>{step}</Text>
              </View>
            ))}
            <Pressable
              style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
              onPress={onClose}
              accessibilityRole="button"
            >
              <Text style={styles.btnText}>Got it</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2000,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 43, 37, 0.35)',
    justifyContent: 'flex-end',
  },
  sheetWrap: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderBottomWidth: 0,
    backgroundColor: HomeStudioTheme.canvas,
  },
  sheet: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 36 : 28,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: PraaniTheme.border,
    marginBottom: 18,
  },
  iconWell: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginBottom: 18,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNum: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: PraaniTheme.primary,
  },
  step: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.ink,
  },
  btn: {
    marginTop: 10,
    borderRadius: 999,
    backgroundColor: PraaniTheme.primary,
    paddingVertical: 15,
    alignItems: 'center',
  },
  btnPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
})
