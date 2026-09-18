import { useEffect, useLayoutEffect } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { clearOpenCheckout, clearOpenSignIn } from '../../redux/membershipPromptSlice'
import {
  registerMembershipOpener,
  registerOtpVerifyOpener,
} from '../../services/billing/membershipNav'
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

  useEffect(() => {
    registerMembershipOpener(() => {
      openMembership(navigation, 'join')
    })
    registerOtpVerifyOpener((params) => {
      openOtpVerify(navigation, params)
    })
    return () => {
      registerMembershipOpener(null)
      registerOtpVerifyOpener(null)
    }
  }, [navigation])

  // One shot — a retry loop here opened OTP / membership twice (visible flicker).
  useLayoutEffect(() => {
    if (pendingSignIn) {
      openOtpVerify(navigation, { reason: 'signin' })
      dispatch(clearOpenSignIn())
      return
    }
    if (pendingCheckout) {
      openMembership(navigation, 'join')
      dispatch(clearOpenCheckout())
    }
  }, [pendingSignIn, pendingCheckout, dispatch, navigation])

  return null
}
