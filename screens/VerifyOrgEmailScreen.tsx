import React, { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import type { RouteProp } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { Button } from '../components/ui/Button'
import { StudioFormShell } from '../components/membership/StudioFormShell'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { ProductCopy } from '../constants/ProductCopy'
import { confirmOrgEmailVerifyToken } from '../services/billing/orgEmailVerify'
import { getSupabase } from '../services/billing/supabase'
import type { MainStackParamList } from '../types'
import { toUserFacingError } from '../utils/userFacingError'

const C = ProductCopy.shipping

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'VerifyOrgEmail'>
  route: RouteProp<MainStackParamList, 'VerifyOrgEmail'>
}

export function VerifyOrgEmailScreen({ navigation, route }: Props): React.ReactElement {
  const token = route.params?.token?.trim() ?? ''
  const [status, setStatus] = useState<'working' | 'ok' | 'error'>('working')
  const [message, setMessage] = useState<string>(C.verifying)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      if (!token) {
        if (!cancelled) {
          setStatus('error')
          setMessage(C.errors.linkInvalid)
        }
        return
      }
      try {
        const supabase = getSupabase()
        if (!supabase) {
          throw new Error(C.errors.unavailable)
        }
        // Confirm is public (token proves ownership); no member session required.
        await confirmOrgEmailVerifyToken(supabase, token)
        if (!cancelled) {
          setStatus('ok')
          setMessage(C.verifySuccessBody)
        }
      } catch (e) {
        if (!cancelled) {
          setStatus('error')
          setMessage(toUserFacingError(e, C.errors.linkInvalid))
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <StudioFormShell title={C.verifyTitle} onBack={() => navigation.replace('HeadphoneClaim')}>
      <View style={styles.wrap}>
        {status === 'working' ? (
          <ActivityIndicator color={PraaniTheme.primary} size="large" />
        ) : null}
        <Text style={styles.title}>
          {status === 'ok'
            ? C.verifySuccessTitle
            : status === 'error'
            ? C.verifyTitle
            : C.verifying}
        </Text>
        <Text style={styles.body}>{message}</Text>
        {status !== 'working' ? (
          <Button
            label={status === 'ok' ? C.verifyContinue : C.title}
            onPress={() => navigation.replace('HeadphoneClaim')}
            fullWidth
          />
        ) : null}
      </View>
    </StudioFormShell>
  )
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 32,
    paddingHorizontal: 8,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
})
