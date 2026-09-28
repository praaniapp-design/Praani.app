import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { ProductCopy } from '../../constants/ProductCopy'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { usePwaInstall } from '../../hooks/usePwaInstall'

type Props = {
  /** True after the first-week card is finished or dismissed. */
  ready: boolean
}

/** One quiet install row. Never on the welcome screen, never on desktop, never on first paint. */
export function HomeInstallRow({ ready }: Props): React.ReactElement | null {
  const {
    isInstalled,
    isPhoneOrTablet,
    dismissedThisVisit,
    dismiss,
    requestInstall,
    isInAppBrowser,
    isIosDevice,
  } = usePwaInstall()

  if (Platform.OS !== 'web' || !ready || !isPhoneOrTablet || isInstalled || dismissedThisVisit) {
    return null
  }

  const I = ProductCopy.install
  const inApp = isInAppBrowser
  const title = inApp ? (isIosDevice ? I.iosInAppTitle : I.androidInAppTitle) : I.installPraani
  const body = inApp ? (isIosDevice ? I.iosInAppSubtitle : I.androidInAppSubtitle) : I.homeSubtitle

  return (
    <View style={styles.row}>
      <Pressable
        style={styles.copy}
        onPress={() => {
          void requestInstall()
        }}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
      </Pressable>
      <Pressable
        onPress={dismiss}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={ProductCopy.paywall.dismiss}
      >
        <Text style={styles.dismiss}>{ProductCopy.paywall.dismiss}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    marginTop: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  copy: { flex: 1, gap: 2 },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
  },
  dismiss: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.muted,
  },
})
