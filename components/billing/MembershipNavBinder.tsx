import { useEffect } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { clearOpenCheckout } from '../../redux/membershipPromptSlice'
import { registerMembershipOpener } from '../../services/billing/membershipNav'
import type { MainStackParamList } from '../../types'

/** Lets the paywall sheet open Membership while sitting outside the stack UI. */
export function MembershipNavBinder(): null {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const dispatch = useAppDispatch()
  const pendingCheckout = useAppSelector((s) => s.membershipPrompt.pendingOpenCheckout)

  useEffect(() => {
    registerMembershipOpener(() => {
      navigation.navigate('KitJoin')
    })
    return () => registerMembershipOpener(null)
  }, [navigation])

  useEffect(() => {
    if (!pendingCheckout) {
      return
    }
    dispatch(clearOpenCheckout())
    navigation.navigate('KitJoin')
  }, [pendingCheckout, dispatch, navigation])

  return null
}
