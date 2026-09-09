import { useEffect } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { clearOpenCheckout, clearOpenSignIn } from '../../redux/membershipPromptSlice'
import { registerMembershipOpener } from '../../services/billing/membershipNav'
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
    return () => registerMembershipOpener(null)
  }, [navigation])

  useEffect(() => {
    if (!pendingCheckout && !pendingSignIn) {
      return
    }
    const mode = pendingSignIn ? 'signIn' : 'join'
    let attempts = 0
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    const open = () => {
      attempts += 1
      try {
        openMembership(navigation, mode)
        if (pendingSignIn) {
          dispatch(clearOpenSignIn())
        } else {
          dispatch(clearOpenCheckout())
        }
      } catch {
        if (attempts < 8) {
          timeoutId = setTimeout(open, 50 * attempts)
        }
      }
    }
    const raf = requestAnimationFrame(() => {
      timeoutId = setTimeout(open, 0)
    })
    return () => {
      cancelAnimationFrame(raf)
      if (timeoutId != null) {
        clearTimeout(timeoutId)
      }
    }
  }, [pendingCheckout, pendingSignIn, dispatch, navigation])

  return null
}
