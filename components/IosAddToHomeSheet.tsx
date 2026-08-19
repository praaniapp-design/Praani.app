import React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../constants/AppConfig'
import { HabitTheme } from '../constants/HabitTheme'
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
          <LinearGradient
            colors={['#12241F', '#0B1412']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.sheet}
          >
            <View style={styles.handle} />
            <View style={styles.iconWell}>
              <Icon name="download-outline" size={22} color={HabitTheme.accent} />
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
              <LinearGradient
                colors={[HabitTheme.accent, 'rgba(30, 107, 87, 1)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.btnGradient}
              >
                <Text style={styles.btnText}>Got it</Text>
              </LinearGradient>
            </Pressable>
          </LinearGradient>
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
    backgroundColor: 'rgba(5, 8, 14, 0.72)',
    justifyContent: 'flex-end',
  },
  sheetWrap: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    borderBottomWidth: 0,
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
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginBottom: 18,
  },
  iconWell: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: HabitTheme.text,
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: HabitTheme.textMuted,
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
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNum: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: HabitTheme.accent,
  },
  step: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: HabitTheme.textSecondary,
  },
  btn: {
    marginTop: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  btnPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  btnGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 999,
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#12241F',
  },
})
