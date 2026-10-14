import React, { useEffect } from 'react'
import { ActivityIndicator, BackHandler, Platform, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'

type Props = {
  visible: boolean
  /** Short status — used only to pick the single line of copy. */
  status?: string
}

/**
 * Full-bleed wait while the order is created.
 * Hidden before Razorpay opens so checkout stays clickable.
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
  const recovering = Boolean(status && /don't pay|already been received/i.test(status))
  const confirming = Boolean(status && /confirming|received/i.test(status))
  const signingIn = Boolean(status && /signing|welcome back|restoring/i.test(status))
  const line = recovering
    ? C.paymentConfirmingTitle
    : confirming
    ? C.checkoutConfirmingTitle
    : signingIn
    ? C.signingInTitle
    : C.checkoutPreparingTitle

  return (
    <View
      style={styles.backdrop}
      accessibilityViewIsModal
      accessibilityLiveRegion="polite"
      accessibilityLabel={line}
      pointerEvents="auto"
    >
      <View style={styles.card}>
        <View style={styles.spinnerWrap}>
          <ActivityIndicator size="large" color={PraaniTheme.primary} />
        </View>
        <Text style={styles.title}>{line}</Text>
        {recovering ? <Text style={styles.body}>{C.paymentConfirmingBody}</Text> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    elevation: 100,
    backgroundColor: 'rgba(220,235,225,0.45)',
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
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
})
