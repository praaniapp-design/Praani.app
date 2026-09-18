/**
 * OtpVerifyScreen — Central OTP verification screen.
 *
 * reason='signup'       New user: registers + creates member session → Home or returnTo
 * reason='signin'       Returning member: loginMemberWithOtp → Home or returnTo
 * reason='payment-gate' Verify before checkout: on success → KitJoin
 *
 * After success, dispatches setMemberSessionActive so isPhoneVerified flips true
 * across the entire app — no other screen ever needs to ask again.
 */

import React, { useCallback, useState } from 'react'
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
import { MobileOtpPanel } from '../components/auth/MobileOtpPanel'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { ProductCopy } from '../constants/ProductCopy'
import { setMemberSessionActive } from '../redux/billingSlice'
import { loginMemberWithOtp } from '../services/billing/memberAuth'
import { getSupabase } from '../services/billing/supabase'
import { ensureKitAuthSession } from '../services/billing/runBillingSync'
import { resetToMainHome } from '../utils/navigateToMain'
import type { MainStackParamList } from '../types'
import { toUserFacingError } from '../utils/userFacingError'

const CM = ProductCopy.membership

type Props = StackScreenProps<MainStackParamList, 'OtpVerify'>

export function OtpVerifyScreen({ route, navigation }: Props) {
  const { phone, reason, returnTo } = route.params ?? {}
  const dispatch = useAppDispatch()
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const titleText =
    reason === 'signin'
      ? CM.signingInTitle
      : reason === 'payment-gate'
      ? 'Verify your mobile'
      : 'Confirm your mobile'

  const subtitleText =
    reason === 'payment-gate' ? 'Enter your mobile to continue.' : 'Enter your mobile to continue.'

  const handleVerified = useCallback(
    async (payload: { phone: string; accessToken: string }) => {
      const { phone: verifiedPhone, accessToken } = payload
      setError(null)
      try {
        const supabase = getSupabase()
        if (!supabase) {
          throw new Error('Session error. Please try again.')
        }

        await ensureKitAuthSession()

        let fullName: string | null = null

        if (reason === 'signin' || reason === 'payment-gate') {
          // Try to login existing member
          setStatusMsg(CM.signingInStatus)
          try {
            const result = await loginMemberWithOtp(supabase, {
              phone: verifiedPhone,
              accessToken,
            })
            fullName = result?.fullName ?? null
          } catch {
            // Not yet a member — that's fine for payment-gate; they'll register in KitJoin
          }
        }
        // reason='signup': we just capture the OTP result and mark verified.
        // The actual registerMember call happens in KitJoin after plan selection.

        dispatch(setMemberSessionActive({ phone: verifiedPhone, name: fullName }))
        setStatusMsg(null)

        // Navigate onward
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
    [reason, returnTo, navigation, dispatch]
  )

  const handleClose = () => {
    // Deep link / replace stack can make canGoBack() lie or goBack() no-op on web.
    // Always hard-exit to Home so Sign in cannot trap the user.
    resetToMainHome(navigation)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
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

        {/* Body */}
        <View style={styles.body}>
          <Text style={styles.subtitle}>{subtitleText}</Text>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {statusMsg ? <Text style={styles.statusText}>{statusMsg}</Text> : null}

          <MobileOtpPanel
            initialPhone={phone}
            allowEditPhone={!phone}
            allowSkip={false}
            requireExistingMember={reason === 'signin'}
            autoSend={!phone}
            onVerified={handleVerified}
            onNotRegistered={(p) => {
              // For signin: user not found → switch to signup reason
              navigation.replace('OtpVerify', { phone: p, reason: 'signup', returnTo })
            }}
          />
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
    padding: PraaniTheme.spacing.xl,
    gap: PraaniTheme.spacing.md,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    color: PraaniTheme.sub,
    marginBottom: PraaniTheme.spacing.sm,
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
