import { useEffect, useLayoutEffect, useRef } from 'react'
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

function useMainStackNavigation(): StackNavigationProp<MainStackParamList> {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const parent = navigation.getParent<StackNavigationProp<MainStackParamList>>()
  return parent ?? navigation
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

  // Register membership and OTP-verify openers for imperative callers (useContentAccess etc.)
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

  // Sign-in from onboarding — open KitJoin signIn before first paint of Home.
  useLayoutEffect(() => {
    if (!pendingSignIn) {
      return
    }
    try {
      openMembership(navigation, 'signIn')
      dispatch(clearOpenSignIn())
    } catch {
      // fall through to retry effect below
    }
  }, [pendingSignIn, dispatch, navigation])

  // Retry loop for checkout/signIn flags that couldn't fire in layout effect.
  const retryRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    if (!pendingCheckout && !pendingSignIn) {
      return
    }

    let attempts = 0
    const MAX_ATTEMPTS = 10
    const mode = pendingSignIn ? 'signIn' : 'join'

    const attempt = () => {
      attempts += 1
      try {
        openMembership(navigation, mode)
        // Clear regardless of mode
        if (pendingSignIn) {
          dispatch(clearOpenSignIn())
        } else {
          dispatch(clearOpenCheckout())
        }
      } catch {
        if (attempts < MAX_ATTEMPTS) {
          retryRef.current = setTimeout(attempt, 60 * attempts)
        } else {
          // Give up — clear flag so it doesn't loop forever on next mount
          if (pendingSignIn) {
            dispatch(clearOpenSignIn())
          } else {
            dispatch(clearOpenCheckout())
          }
        }
      }
    }

    // Use rAF + short timeout so the stack has definitely mounted
    const rafId = requestAnimationFrame(() => {
      retryRef.current = setTimeout(attempt, 0)
    })

    return () => {
      cancelAnimationFrame(rafId)
      if (retryRef.current != null) {
        clearTimeout(retryRef.current)
      }
    }
  }, [pendingCheckout, pendingSignIn, dispatch, navigation])

  return null
}
