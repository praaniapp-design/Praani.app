/**
 * OtpVerifyScreen — Central OTP verification screen.
 *
 * reason='signup'       New user: registers + creates member session → Home or returnTo
 * reason='signin'       Returning member: loginMemberWithOtp → Home or returnTo
 * reason='payment-gate' Verify before checkout: on success → KitJoin
 *
 * After success, dispatches setMemberSessionActive so isPhoneVerified flips true
 * across the entire app — no other screen ever needs to ask again.
 * If already trusted on this install, silently restores and exits (no SMS).
 */

import React, { useCallback, useEffect, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import type { StackScreenProps } from '@react-navigation/stack'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useAppSelector } from '../hooks/useAppSelector'
import { MobileOtpPanel } from '../components/auth/MobileOtpPanel'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { ProductCopy } from '../constants/ProductCopy'
import { setDisplayName, setMemberSessionActive, setVerifiedIdentity } from '../redux/billingSlice'
import { loginMemberWithOtp } from '../services/billing/memberAuth'
import { selectPhoneTrust } from '../services/billing/phoneTrust'
import { getOrCreateInstallId } from '../services/billing/installId'
import { getSupabase } from '../services/billing/supabase'
import {
  ensureKitAuthSession,
  refreshBillingEntitlements,
} from '../services/billing/runBillingSync'
import { resetToMainHome } from '../utils/navigateToMain'
import type { MainStackParamList } from '../types'
import { toUserFacingError } from '../utils/userFacingError'

const CM = ProductCopy.membership

type Props = StackScreenProps<MainStackParamList, 'OtpVerify'>

export function OtpVerifyScreen({ route, navigation }: Props) {
  const { phone, reason, returnTo } = route.params ?? {}
  const dispatch = useAppDispatch()
  const phoneTrust = useAppSelector(selectPhoneTrust)
  const displayName = useAppSelector((s) => s.billing?.displayName ?? null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [skipping, setSkipping] = useState(false)

  // Already trusted on this install → never show OTP again (same phone).
  useEffect(() => {
    if (!phoneTrust.isTrustedOnThisInstall || !phoneTrust.verifiedPhone) {
      return
    }
    if (phone && phone.replace(/\D/g, '').slice(-10) !== phoneTrust.verifiedPhone) {
      return
    }
    let cancelled = false
    setSkipping(true)
    void (async () => {
      try {
        const supabase = getSupabase()
        if (supabase) {
          await ensureKitAuthSession()
          try {
            const profile = await loginMemberWithOtp(supabase, {
              phone: phoneTrust.verifiedPhone!,
              accessToken: '',
              installId: await getOrCreateInstallId(),
            })
            if (!cancelled) {
              const restoredName = profile?.fullName || phoneTrust.displayName || displayName
              if (restoredName) {
                dispatch(setDisplayName(restoredName))
              }
              dispatch(
                setMemberSessionActive({
                  phone: phoneTrust.verifiedPhone!,
                  name: restoredName || null,
                })
              )
              await refreshBillingEntitlements(dispatch)
            }
          } catch {
            /* still trusted locally */
          }
        }
      } finally {
        if (cancelled) {
          return
        }
        if (reason === 'payment-gate') {
          navigation.replace('KitJoin', { mode: 'join' })
        } else if (returnTo) {
          navigation.replace(returnTo as keyof MainStackParamList as any)
        } else {
          resetToMainHome(navigation)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [
    phoneTrust.isTrustedOnThisInstall,
    phoneTrust.verifiedPhone,
    phoneTrust.displayName,
    displayName,
    phone,
    reason,
    returnTo,
    navigation,
    dispatch,
  ])

  const titleText =
    reason === 'signin'
      ? CM.signingInTitle
      : reason === 'payment-gate'
      ? 'Verify your mobile'
      : 'Confirm mobile'

  const handleVerified = useCallback(
    async (payload: { phone: string; accessToken: string; name?: string }) => {
      const { phone: verifiedPhone, accessToken, name: enteredName } = payload
      setError(null)
      try {
        const supabase = getSupabase()
        if (!supabase) {
          throw new Error('Session error. Please try again.')
        }

        await ensureKitAuthSession()

        let fullName: string | null = enteredName?.trim() || displayName || null

        if (reason === 'signin' || reason === 'payment-gate') {
          setStatusMsg(CM.signingInStatus)
          try {
            const result = await loginMemberWithOtp(supabase, {
              phone: verifiedPhone,
              accessToken,
            })
            fullName = result?.fullName || fullName
          } catch {
            // Not yet a member — that's fine for payment-gate; they'll register in KitJoin
          }
        }

        if (fullName) {
          dispatch(setDisplayName(fullName))
        }
        dispatch(setVerifiedIdentity({ phone: verifiedPhone, name: fullName }))
        dispatch(setMemberSessionActive({ phone: verifiedPhone, name: fullName }))
        setStatusMsg(null)

        if (reason === 'payment-gate') {
          navigation.replace('KitJoin', { mode: 'join' })
        } else if (returnTo) {
          navigation.replace(returnTo as keyof MainStackParamList as any)
        } else {
          resetToMainHome(navigation)
        }
      } catch (e) {
        setError(toUserFacingError(e, 'Verification failed. Please try again.'))
        setStatusMsg(null)
      }
    },
    [reason, returnTo, navigation, dispatch, displayName]
  )

  const handleClose = () => {
    if (reason === 'payment-gate') {
      navigation.replace('KitJoin', { mode: 'join' })
      return
    }
    if (navigation.canGoBack()) {
      navigation.goBack()
      return
    }
    resetToMainHome(navigation)
  }

  if (skipping) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={[styles.body, { justifyContent: 'center' }]}>
          <Text style={styles.statusText}>Opening…</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={handleClose}
            hitSlop={12}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backIcon}>{'←'}</Text>
          </Pressable>
          <Text style={styles.headerTitle}>{titleText}</Text>
          <View style={styles.backBtn} />
        </View>

        <View style={styles.body}>
          <View style={styles.otpCard}>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            {statusMsg ? <Text style={styles.statusText}>{statusMsg}</Text> : null}

            <MobileOtpPanel
              initialPhone={phone}
              initialName={displayName ?? ''}
              allowEditPhone={!phone}
              allowEditName
              requireName={!displayName || reason === 'signup'}
              allowSkip={false}
              requireExistingMember={reason === 'signin'}
              autoSend={!phone}
              title=""
              subtitle=""
              onVerified={handleVerified}
              onNotRegistered={(p) => {
                navigation.replace('OtpVerify', { phone: p, reason: 'signup', returnTo })
              }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: PraaniTheme.canvas,
  },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PraaniTheme.spacing.md,
    paddingVertical: PraaniTheme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: PraaniTheme.border,
  },
  headerTitle: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
    textAlign: 'center',
    flex: 1,
  },
  backBtn: {
    width: 40,
    alignItems: 'flex-start',
  },
  backIcon: {
    fontSize: 22,
    color: PraaniTheme.primary,
  },
  body: {
    flex: 1,
    padding: PraaniTheme.spacing.lg,
    justifyContent: 'center',
  },
  otpCard: {
    padding: PraaniTheme.spacing.lg,
    borderRadius: 20,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    gap: PraaniTheme.spacing.md,
    ...PraaniTheme.shadowCard,
  },
  errorText: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.danger,
    backgroundColor: PraaniTheme.dangerSoft,
    borderRadius: 8,
    padding: PraaniTheme.spacing.sm,
  },
  statusText: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.primary,
    textAlign: 'center',
    padding: PraaniTheme.spacing.sm,
  },
})
