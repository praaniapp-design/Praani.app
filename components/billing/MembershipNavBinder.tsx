import { useEffect, useLayoutEffect } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { setMemberSessionActive } from '../../redux/billingSlice'
import { clearOpenCheckout, clearOpenSignIn } from '../../redux/membershipPromptSlice'
import {
  registerMembershipOpener,
  registerOtpVerifyOpener,
} from '../../services/billing/membershipNav'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
import { getOrCreateInstallId } from '../../services/billing/installId'
import { loginMemberWithOtp } from '../../services/billing/memberAuth'
import {
  ensureKitAuthSession,
  refreshBillingEntitlements,
} from '../../services/billing/runBillingSync'
import { getSupabase } from '../../services/billing/supabase'
import type { MainStackParamList } from '../../types'
import { resolveMainStackNavigation } from '../../utils/navigateToMain'

function useMainStackNavigation(): StackNavigationProp<MainStackParamList> {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  return resolveMainStackNavigation(navigation)
}

function openMembership(
  navigation: StackNavigationProp<MainStackParamList>,
  mode: 'join' | 'signIn' = 'join'
): void {
  navigation.navigate('KitJoin', { mode })
}

function openOtpVerify(
  navigation: StackNavigationProp<MainStackParamList>,
  params?: MainStackParamList['OtpVerify']
): void {
  navigation.navigate('OtpVerify', params)
}

/** Lets paywall / onboarding open Membership while sitting outside the stack UI. */
export function MembershipNavBinder(): null {
  const navigation = useMainStackNavigation()
  const dispatch = useAppDispatch()
  const pendingCheckout = useAppSelector((s) => s.membershipPrompt.pendingOpenCheckout)
  const pendingSignIn = useAppSelector((s) => s.membershipPrompt.pendingOpenSignIn)
  const phoneTrust = useAppSelector(selectPhoneTrust)

  useEffect(() => {
    registerMembershipOpener(() => {
      openMembership(navigation, 'join')
    })
    registerOtpVerifyOpener((params) => {
      // Never open OTP when this install is already trusted (same phone).
      if (phoneTrust.isTrustedOnThisInstall) {
        if (params?.reason === 'payment-gate' || params?.reason === 'signin') {
          openMembership(navigation, 'join')
          return
        }
      }
      openOtpVerify(navigation, params)
    })
    return () => {
      registerMembershipOpener(null)
      registerOtpVerifyOpener(null)
    }
  }, [navigation, phoneTrust.isTrustedOnThisInstall])

  // One shot — a retry loop here opened OTP / membership twice (visible flicker).
  useLayoutEffect(() => {
    if (pendingSignIn) {
      dispatch(clearOpenSignIn())
      if (phoneTrust.isTrustedOnThisInstall && phoneTrust.verifiedPhone) {
        void (async () => {
          try {
            const supabase = getSupabase()
            if (supabase) {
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
            }
          } catch {
            openMembership(navigation, 'join')
          }
        })()
        return
      }
      openOtpVerify(navigation, { reason: 'signin' })
      return
    }
    if (pendingCheckout) {
      openMembership(navigation, 'join')
      dispatch(clearOpenCheckout())
    }
  }, [
    pendingSignIn,
    pendingCheckout,
    dispatch,
    navigation,
    phoneTrust.isTrustedOnThisInstall,
    phoneTrust.verifiedPhone,
    phoneTrust.displayName,
  ])

  return null
}
