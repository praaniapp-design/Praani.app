import React from 'react'
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { ProductCopy } from '../../constants/ProductCopy'
import { openMembershipScreen, openOtpVerifyScreen } from '../../services/billing/membershipNav'
import { useAppSelector } from '../../hooks/useAppSelector'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

type Props = {
  visible: boolean
  onClose: () => void
  onSubscribed?: () => void
  /** What they tried to open — e.g. "Long exhale" */
  lockedLabel?: string | null
  /** Progress line — e.g. "3 of 8 free in Breathe" */
  freeProgress?: string | null
}

const P = ProductCopy.paywall

export function PaywallSheet({ visible, onClose, lockedLabel, freeProgress }: Props) {
  const isPhoneVerified = useAppSelector(
    (s) => (s.billing as any)?.isPhoneVerified ?? false
  ) as boolean
  const phoneOtpVerifiedPhone = useAppSelector(
    (s) => (s.billing as any)?.phoneOtpVerifiedPhone ?? null
  ) as string | null

  // Verified = either new flag or legacy OTP session
  const phoneKnown = isPhoneVerified || Boolean(phoneOtpVerifiedPhone)

  const onContinue = () => {
    onClose()
    if (!phoneKnown) {
      // Phone unknown → verify first, OtpVerify will route to KitJoin on success
      openOtpVerifyScreen({ reason: 'payment-gate' })
    } else {
      openMembershipScreen()
    }
  }

  const title = lockedLabel ? `Unlock ${lockedLabel}` : P.title
  const ctaLabel = !phoneKnown ? 'Verify mobile to join' : P.cta

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <TouchableOpacity onPress={onClose} style={styles.close} accessibilityLabel="Close">
              <Icon name="close" size={22} color={PraaniTheme.ink} />
            </TouchableOpacity>

            <Text style={styles.eyebrow}>{P.eyebrow}</Text>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.sub}>{P.subtitle}</Text>
            {freeProgress ? <Text style={styles.progress}>{freeProgress}</Text> : null}

            {P.valueProps.map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Icon name="checkmark-circle" size={18} color={PraaniTheme.primary} />
                <Text style={styles.bullet}>{line}</Text>
              </View>
            ))}

            {!phoneKnown ? (
              <View style={styles.phoneHint}>
                <Icon name="phone-portrait-outline" size={16} color={PraaniTheme.primary} />
                <Text style={styles.phoneHintText}>
                  A quick one-time mobile verification is needed before checkout.
                </Text>
              </View>
            ) : null}

            <View style={styles.plans}>
              <Text style={styles.planNote}>{P.planNote}</Text>
            </View>

            <Button label={ctaLabel} onPress={onContinue} fullWidth />
            <Button label={P.dismiss} onPress={onClose} variant="ghost" fullWidth />
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 43, 37, 0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: PraaniTheme.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 24,
  },
  scroll: { padding: 24, paddingTop: 16 },
  close: { alignSelf: 'flex-end', padding: 4 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.caption.fontSize,
    letterSpacing: 1.2,
    color: PraaniTheme.primary,
    marginBottom: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.title.fontSize,
    lineHeight: PraaniTheme.type.title.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
    marginBottom: 12,
  },
  progress: {
    fontFamily: HomeFonts.semiBold,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.primary,
    marginBottom: 16,
  },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  bullet: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  phoneHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  },
  phoneHintText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.primary,
  },
  plans: { marginTop: 12, marginBottom: 8 },
  planNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
  },
})
