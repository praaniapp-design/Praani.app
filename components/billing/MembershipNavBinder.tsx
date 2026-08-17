import React, { useEffect } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { registerMembershipOpener } from '../../services/billing/membershipNav'
import type { MainStackParamList } from '../../types'

/** Lets the paywall sheet open Membership while sitting outside the stack UI. */
export function MembershipNavBinder(): null {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()

  useEffect(() => {
    registerMembershipOpener(() => {
      navigation.navigate('KitJoin')
    })
    return () => registerMembershipOpener(null)
  }, [navigation])

  return null
}
