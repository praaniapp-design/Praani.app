/**
 * SessionRecoveryModal — shown when bootstrap fails to create a Supabase session.
 *
 * Offers the user two options:
 *  1. Re-verify mobile → opens OtpVerifyScreen (signin reason)
 *  2. Continue as guest → clears the recovery flag
 *
 * This protects returning Pro users from silently losing their session.
 */

import React from 'react'
import { Modal, StyleSheet, Text, View } from 'react-native'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { setSessionNeedsRecovery } from '../../redux/billingSlice'
import { openOtpVerifyScreen } from '../../services/billing/membershipNav'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { Button } from '../ui/Button'

export function SessionRecoveryModal(): React.ReactElement | null {
  const dispatch = useAppDispatch()
  const sessionNeedsRecovery = useAppSelector(
    (s) => (s.billing as any)?.sessionNeedsRecovery ?? false
  ) as boolean
  const bootstrapComplete = useAppSelector((s) => s.billing?.bootstrapComplete ?? false)
  const isPro = useAppSelector((s) => s.billing?.isPro ?? false)

  // Only show if bootstrap is done, session is broken, AND user was previously Pro
  // (non-Pro guests have nothing to recover)
  if (!bootstrapComplete || !sessionNeedsRecovery || !isPro) {
    return null
  }

  const onRecover = () => {
    dispatch(setSessionNeedsRecovery(false))
    openOtpVerifyScreen({ reason: 'signin' })
  }

  const onDismiss = () => {
    dispatch(setSessionNeedsRecovery(false))
  }

  return (
    <Modal visible animationType="fade" transparent onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.emoji}>🔐</Text>
          <Text style={styles.title}>Session expired</Text>
          <Text style={styles.body}>
            Your membership session has expired or couldn't be restored. Verify your mobile to
            continue as a member.
          </Text>

          <View style={styles.actions}>
            <Button label="Verify mobile to restore" onPress={onRecover} fullWidth />
            <Button label="Continue as guest" onPress={onDismiss} variant="ghost" fullWidth />
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 43, 37, 0.55)',
    justifyContent: 'center',
    padding: PraaniTheme.spacing.xl,
  },
  card: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    padding: PraaniTheme.spacing.xl,
    gap: PraaniTheme.spacing.md,
    alignItems: 'center',
    ...PraaniTheme.shadowCard,
  },
  emoji: {
    fontSize: 40,
    marginBottom: 4,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.title.fontSize,
    lineHeight: PraaniTheme.type.title.lineHeight,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
    textAlign: 'center',
    marginBottom: 4,
  },
  actions: {
    width: '100%',
    gap: PraaniTheme.spacing.sm,
  },
})
