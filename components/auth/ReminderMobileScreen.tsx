/**
 * One skippable mobile field after the first Google sign-in.
 * Same canvas as the sign-in page and Home.
 */
import React, { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Theme from '../../constants/theme'
import { ProductCopy } from '../../constants/ProductCopy'
import { HomeBackdrop } from '../home/v3/HomeBackdrop'
import { FormField } from '../membership/FormPrimitives'
import { Atmosphere, Button, Card, Text } from '../ds'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import { saveReminderMobile } from '../../services/billing/memberAuth'
import { getSupabase } from '../../services/billing/supabase'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { dismissGoogleReminder, rememberGoogleMobile } from '../../redux/billingSlice'
import { toUserFacingError } from '../../utils/userFacingError'

const C = Theme.color
const G = ProductCopy.google

export function ReminderMobileScreen({
  onDone,
}: {
  onDone?: () => void
} = {}): React.ReactElement {
  const dispatch = useAppDispatch()
  const insets = useSafeAreaInsets()
  const now = useMemo(() => new Date(), [])
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const finish = () => {
    onDone?.()
  }

  const onSkip = () => {
    dispatch(dismissGoogleReminder())
    finish()
  }

  const onContinue = () => {
    const digits = normalizeIndianMobile(mobile)
    if (!isValidIndianMobile(digits)) {
      setError(ProductCopy.otp.invalidMobile)
      return
    }
    setBusy(true)
    setError(null)
    void (async () => {
      try {
        const supabase = getSupabase()
        if (!supabase) throw new Error(G.unavailable)
        await saveReminderMobile(supabase, digits)
        dispatch(rememberGoogleMobile(digits))
        finish()
      } catch (e) {
        setError(toUserFacingError(e, G.unavailable))
        setBusy(false)
      }
    })()
  }

  return (
    <View style={styles.root} testID="google-reminder-mobile">
      <Atmosphere />
      <HomeBackdrop now={now} />
      <View
        style={[styles.page, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 28 }]}
      >
        <Text variant="display" style={styles.title}>
          {G.reminderTitle}
        </Text>
        <Card style={styles.card}>
          <FormField
            label={ProductCopy.membership.fields.mobile}
            value={mobile}
            onChangeText={(t) => {
              setMobile(t.replace(/\D/g, '').slice(0, 10))
              setError(null)
            }}
            keyboardType="number-pad"
            maxLength={10}
            error={error}
          />
          <Button
            label={G.reminderContinue}
            onPress={() => {
              if (!busy) onContinue()
            }}
            accessibilityLabel={G.reminderContinue}
            style={styles.continue}
          />
          <Button
            kind="quiet"
            label={G.reminderSkip}
            onPress={onSkip}
            accessibilityLabel={G.reminderSkip}
            style={styles.skip}
          />
        </Card>
      </View>
    </View>
  )
}

export function ReminderMobilePrompt(): React.ReactElement | null {
  const show = useAppSelector((s) => Boolean(s.billing?.showReminderMobile))
  if (!show) return null
  return (
    <View style={styles.cover}>
      <ReminderMobileScreen />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  cover: { ...StyleSheet.absoluteFillObject, zIndex: 40 },
  page: {
    flex: 1,
    paddingHorizontal: 24,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'center',
  },
  title: { marginBottom: 22 },
  card: {
    borderRadius: 28,
    borderColor: 'rgba(143,209,168,0.2)',
    paddingVertical: 22,
    paddingHorizontal: 22,
  },
  continue: { marginTop: 8 },
  skip: { alignSelf: 'center', marginTop: 4 },
})
