/**
 * SessionRecoveryModal — shown when bootstrap fails to create a Supabase session.
 *
 * Trusted install → silent restore (empty-token login + installId).
 * Otherwise: re-verify mobile or continue as guest.
 */

import { phoneOtpEnabled } from '../../services/auth/phoneOtpFlags'
import React, { useEffect, useRef, useState } from 'react'
import { Modal, StyleSheet, Text, View } from 'react-native'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { setMemberSessionActive, setSessionNeedsRecovery } from '../../redux/billingSlice'
import { openOtpVerifyScreen } from '../../services/billing/membershipNav'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
import { getOrCreateInstallId } from '../../services/billing/installId'
import { loginMemberWithOtp } from '../../services/billing/memberAuth'
import {
  ensureKitAuthSession,
  refreshBillingEntitlements,
} from '../../services/billing/runBillingSync'
import { getSupabase } from '../../services/billing/supabase'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { Button } from '../ui/Button'

export function SessionRecoveryModal(): React.ReactElement | null {
  const dispatch = useAppDispatch()
  const sessionNeedsRecovery = useAppSelector(
    (s) => (s.billing as any)?.sessionNeedsRecovery ?? false
  ) as boolean
  const bootstrapComplete = useAppSelector((s) => s.billing?.bootstrapComplete ?? false)
  const isPro = useAppSelector((s) => s.billing?.isPro ?? false)
  const phoneTrust = useAppSelector(selectPhoneTrust)
  const [silentBusy, setSilentBusy] = useState(false)
  const silentTried = useRef(false)

  // Trusted install: try silent restore once, never SMS.
  useEffect(() => {
    if (!bootstrapComplete || !sessionNeedsRecovery || !isPro) {
      return
    }
    if (!phoneTrust.isTrustedOnThisInstall || !phoneTrust.verifiedPhone) {
      return
    }
    if (silentTried.current) {
      return
    }
    silentTried.current = true
    setSilentBusy(true)
    void (async () => {
      try {
        const supabase = getSupabase()
        if (!supabase) {
          throw new Error('unavailable')
        }
        await ensureKitAuthSession()
        const profile = await loginMemberWithOtp(supabase, {
          phone: phoneTrust.verifiedPhone!,
          accessToken: '',
          installId: await getOrCreateInstallId(),
        })
        dispatch(
          setMemberSessionActive({
            phone: phoneTrust.verifiedPhone!,
            name: profile?.fullName || phoneTrust.displayName,
          })
        )
        await refreshBillingEntitlements(dispatch)
        dispatch(setSessionNeedsRecovery(false))
      } catch {
        // Keep modal for manual verify / guest — do not auto-open OTP.
      } finally {
        setSilentBusy(false)
      }
    })()
  }, [
    bootstrapComplete,
    sessionNeedsRecovery,
    isPro,
    phoneTrust.isTrustedOnThisInstall,
    phoneTrust.verifiedPhone,
    phoneTrust.displayName,
    dispatch,
  ])

  // Only show if bootstrap is done, session is broken, AND user was previously Pro
  if (!bootstrapComplete || !sessionNeedsRecovery || !isPro) {
    return null
  }

  // While silent restore runs (or after success clears the flag), hide the modal.
  if (phoneTrust.isTrustedOnThisInstall && (silentBusy || !silentTried.current)) {
    return null
  }

  const onRecover = () => {
    dispatch(setSessionNeedsRecovery(false))
    if (phoneTrust.isTrustedOnThisInstall) {
      // Guest continue path already cleared; trusted users should not SMS.
      return
    }
    openOtpVerifyScreen({ reason: 'signin' })
  }

  const onDismiss = () => {
    dispatch(setSessionNeedsRecovery(false))
  }

  // Trusted but silent restore failed → guest continue only (no SMS).
  if (phoneTrust.isTrustedOnThisInstall) {
    return (
      <Modal visible animationType="fade" transparent onRequestClose={onDismiss}>
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <Text style={styles.emoji}>🔐</Text>
            <Text style={styles.title}>Session expired</Text>
            <Text style={styles.body}>
              We couldn&apos;t restore your membership session automatically. Continue as guest —
              your verified mobile stays on this device.
            </Text>
            <View style={styles.actions}>
              <Button label={ProductCopy.recovery.continueAsGuest} onPress={onDismiss} fullWidth />
            </View>
          </View>
        </View>
      </Modal>
    )
  }

  return (
    <Modal visible animationType="fade" transparent onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.emoji}>🔐</Text>
          <Text style={styles.title}>Session expired</Text>
          <Text style={styles.body}>
            {phoneOtpEnabled
              ? 'Your membership session has expired or couldn\u2019t be restored. Verify your mobile to continue as a member.'
              : 'Your membership session has expired or couldn\u2019t be restored. Sign in with Google to continue as a member.'}
          </Text>

          <View style={styles.actions}>
            <Button
              label={phoneOtpEnabled ? ProductCopy.recovery.verifyToRestore : 'Sign in to restore'}
              onPress={onRecover}
              fullWidth
            />
            <Button
              label={ProductCopy.recovery.continueAsGuest}
              onPress={onDismiss}
              variant="ghost"
              fullWidth
            />
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5,10,8,0.55)',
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
