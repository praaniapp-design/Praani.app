import React from 'react'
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
  icon: IconName
  label: string
}

function stepsFor(kind: PwaInstallGuideKind): Step[] {
  const I = ProductCopy.install
  switch (kind) {
    case 'in-app':
      return [
        { icon: 'apps-outline', label: 'Browser menu' },
        { icon: 'arrow-forward', label: I.openInSafari },
      ]
    case 'android':
      return [
        { icon: 'apps-outline', label: 'Menu' },
        { icon: 'download-outline', label: I.installApp },
      ]
    default:
      return [
        { icon: 'arrow-forward', label: 'Share' },
        { icon: 'add', label: I.addToHomeScreen },
      ]
  }
}

function titleFor(kind: PwaInstallGuideKind): string {
  if (kind === 'in-app') {
    return ProductCopy.install.inAppTitle
  }
  return ProductCopy.install.addToHomeScreen
}

export function IosAddToHomeSheet() {
  const { showInstallGuide, installGuideKind, closeInstallSheet } = usePwaInstall()

  if (Platform.OS !== 'web' || !showInstallGuide) {
    return null
  }

  const steps = stepsFor(installGuideKind)

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable style={styles.backdrop} onPress={closeInstallSheet}>
        <View style={styles.sheetWrap} onStartShouldSetResponder={() => true}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheet}>
              <View style={styles.handle} />
              <PwaAppIcon size={64} style={styles.icon} />
              <Text style={styles.appName}>{AppConfig.appName}</Text>
              <Text style={styles.title}>{titleFor(installGuideKind)}</Text>

              <View style={styles.steps}>
                {steps.map((step, index) => (
                  <React.Fragment key={step.label}>
                    {index > 0 ? (
                      <Icon name="chevron-forward" size={14} color={PraaniTheme.muted} />
                    ) : null}
                    <View style={styles.step}>
                      <View style={styles.stepIcon}>
                        <Icon name={step.icon} size={16} color={PraaniTheme.primary} />
                      </View>
                      <Text style={styles.stepLabel}>{step.label}</Text>
                    </View>
                  </React.Fragment>
                ))}
              </View>

              <Pressable
                style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
                onPress={closeInstallSheet}
                accessibilityRole="button"
              >
                <Text style={styles.btnText}>{ProductCopy.install.done}</Text>
              </Pressable>
            </View>
          </Pressable>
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
    backgroundColor: 'rgba(26, 43, 37, 0.4)',
    justifyContent: 'flex-end',
  },
  sheetWrap: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    backgroundColor: HomeStudioTheme.canvas,
  },
  sheet: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 36 : 28,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: PraaniTheme.border,
    marginBottom: 20,
  },
  icon: {
    marginBottom: 12,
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
    fontSize: 22,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    marginBottom: 24,
  },
  steps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 28,
    flexWrap: 'wrap',
  },
  step: {
    alignItems: 'center',
    gap: 8,
    minWidth: 88,
  },
  stepIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: PraaniTheme.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
  btn: {
    alignSelf: 'stretch',
    borderRadius: 14,
    backgroundColor: PraaniTheme.primary,
    paddingVertical: 15,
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
})
