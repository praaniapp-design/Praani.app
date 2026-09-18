/**
 * MobileVerifyNudgeStrip — soft nudge to verify mobile for users who skipped.
 *
 * Shown on the Home screen, under Daily Flow, similar position to MembershipGuestStrip.
 * Uses progressive messaging (more direct each time it's re-shown after dismissal).
 */

import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { dismissMobileNudge, selectShowMobileNudge } from '../../redux/membershipPromptSlice'
import { openOtpVerifyScreen } from '../../services/billing/membershipNav'
import { Icon } from '../ui/Icon'

const MESSAGES = [
  'Add your mobile once — then you’re set on this phone.',
  'A quick mobile check unlocks membership checkout.',
  'Verify once to keep your practice synced.',
]

/** Soft mobile-verify strip — guests from first app open onwards. */
export function MobileVerifyNudgeStrip(): React.ReactElement | null {
  const dispatch = useAppDispatch()
  const show = useAppSelector(selectShowMobileNudge)
  const shownCount = useAppSelector((s) => s.membershipPrompt.mobileNudgeShownCount)

  if (!show) {
    return null
  }

  const msgIndex = Math.min(shownCount, MESSAGES.length - 1)
  const copy = MESSAGES[msgIndex]

  const onVerify = () => {
    dispatch(dismissMobileNudge({ hours: 48 }))
    openOtpVerifyScreen({ reason: 'signup' })
  }

  const onDismiss = () => {
    dispatch(dismissMobileNudge({ hours: 24 }))
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        style={styles.row}
        onPress={onVerify}
        accessibilityRole="button"
        accessibilityLabel="Verify mobile"
      >
        <Icon name="phone-portrait-outline" size={16} color={PraaniTheme.primary} />
        <Text style={styles.copy}>{copy}</Text>
        <Text style={styles.cta}>Verify</Text>
      </Pressable>
      <Pressable onPress={onDismiss} hitSlop={10} accessibilityLabel="Dismiss" style={styles.close}>
        <Icon name="close" size={16} color={PraaniTheme.muted} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: PraaniTheme.spacing.sm,
    marginBottom: PraaniTheme.spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: PraaniTheme.spacing.md,
    paddingRight: 4,
    ...PraaniTheme.shadowCard,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  copy: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.ink,
  },
  cta: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.primary,
  },
  close: { padding: 10 },
})
