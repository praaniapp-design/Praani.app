import React, { useEffect } from 'react'
import { ActivityIndicator, BackHandler, Platform, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'

type Props = {
  visible: boolean
  /** Short status under the title. */
  status?: string
}

/**
 * Full-bleed wait state while Razorpay order is created / checkout opens.
 * Blocks interaction so users don’t refresh or tap back mid-pay.
 */
export function CheckoutPreparingOverlay({ visible, status }: Props): React.ReactElement | null {
  useEffect(() => {
    if (!visible || Platform.OS === 'web') {
      return undefined
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true)
    return () => sub.remove()
  }, [visible])

  if (!visible) {
    return null
  }

  const C = ProductCopy.membership
  const confirming = Boolean(status && /confirming|received/i.test(status))
  const signingIn = Boolean(status && /signing|welcome back|restoring/i.test(status))
  const title = confirming
    ? C.checkoutConfirmingTitle
    : signingIn
    ? C.signingInTitle
    : C.checkoutPreparingTitle
  const body = status || C.checkoutPreparingBody
  const hint = signingIn ? C.signingInHint : C.checkoutPreparingHint

  return (
    <View
      style={styles.backdrop}
      accessibilityViewIsModal
      accessibilityLiveRegion="polite"
      accessibilityLabel={title}
      pointerEvents="auto"
    >
      <View style={styles.card}>
        <View style={styles.spinnerWrap}>
          <ActivityIndicator size="large" color={PraaniTheme.primary} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    elevation: 100,
    backgroundColor: 'rgba(26, 43, 37, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: PraaniTheme.card,
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 32,
    alignItems: 'center',
    gap: 10,
    ...PraaniTheme.shadowHero,
  },
  spinnerWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 22,
    lineHeight: 28,
    color: PraaniTheme.ink,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  body: {
    fontFamily: HomeFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.muted,
    textAlign: 'center',
    marginTop: 6,
  },
})
