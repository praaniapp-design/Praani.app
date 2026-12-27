import { phoneOtpEnabled } from '../../services/auth/phoneOtpFlags'
import React from 'react'
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { ProductCopy } from '../../constants/ProductCopy'
import { openMembershipScreen, openOtpVerifyScreen } from '../../services/billing/membershipNav'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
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

import { MembershipValueStack } from '../membership/MembershipValueStack'

const P = ProductCopy.paywall

export function PaywallSheet({ visible, onClose, lockedLabel, freeProgress }: Props) {
  const { isTrustedOnThisInstall: phoneKnown } = useAppSelector(selectPhoneTrust)

  const onContinue = () => {
    onClose()
    if (phoneOtpEnabled && !phoneKnown) {
      openOtpVerifyScreen({ reason: 'payment-gate' })
    } else {
      openMembershipScreen()
    }
  }

  const title = lockedLabel ? `Keep ${lockedLabel} continuous` : P.title
  const ctaLabel = phoneOtpEnabled && !phoneKnown ? 'Verify mobile to join' : P.cta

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

            <MembershipValueStack compact />

            {phoneOtpEnabled && !phoneKnown ? (
              <View style={styles.phoneHint}>
                <Icon name="phone-portrait-outline" size={16} color={PraaniTheme.primary} />
                <Text style={styles.phoneHintText}>
                  A quick one-time mobile verification is needed before checkout.
                </Text>
              </View>
            ) : null}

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
    backgroundColor: 'rgba(5,10,8,0.35)',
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
    fontFamily: DisplayFonts.regular,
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
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.primary,
  },
  plans: { marginTop: 12, marginBottom: 8 },
  planNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.sub,
  },
})
