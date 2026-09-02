import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { HomeLeafButton } from '../components/home/studio/HomeLeafButton'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { webMaxWidth } from '../constants/responsive'
import { useEntitlements } from '../hooks/useEntitlements'
import { fetchMemberProfile } from '../services/billing/memberAuth'
import { ensureKitAuthSession } from '../services/billing/runBillingSync'
import { getSupabase } from '../services/billing/supabase'
import { submitHeadphoneClaim } from '../services/billing/kitCheckout'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'HeadphoneClaim'>
}

export function HeadphoneClaimScreen({ navigation }: Props): React.ReactElement {
  const { username, displayName } = useEntitlements()
  const [organizationName, setOrganizationName] = useState('')
  const [employeeCode, setEmployeeCode] = useState('')
  const [shippingAddress, setShippingAddress] = useState('')
  const [busy, setBusy] = useState(false)
  const [prefilled, setPrefilled] = useState(false)

  React.useEffect(() => {
    if (prefilled) {
      return
    }
    void (async () => {
      const supabase = getSupabase()
      if (!supabase) {
        return
      }
      const profile = await fetchMemberProfile(supabase)
      if (profile.organizationName) {
        setOrganizationName(profile.organizationName)
      }
      setPrefilled(true)
    })()
  }, [prefilled])

  const onSubmit = async () => {
    if (!shippingAddress.trim() || !organizationName.trim() || !employeeCode.trim()) {
      Alert.alert('Details', 'Add your address, organization, and employee number.')
      return
    }
    setBusy(true)
    try {
      await ensureKitAuthSession()
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error('Membership is unavailable right now. Please try again later.')
      }
      const profile = await fetchMemberProfile(supabase)
      await submitHeadphoneClaim(supabase, {
        fullName: profile.fullName || displayName || 'Member',
        organizationName,
        ecNo: employeeCode,
        branchAddress: shippingAddress,
        mobile: profile.username || username || '',
      })
      Alert.alert('Done', "Thanks. We'll be in touch when it ships.", [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (e) {
      Alert.alert(
        'Something went wrong',
        e instanceof Error ? e.message : 'Could not submit request. Try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Your headphones</Text>
        <Text style={styles.sub}>
          Address, organization, and employee number — as you write them.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, webMaxWidth(560)]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Field
            label="Shipping address"
            value={shippingAddress}
            onChangeText={setShippingAddress}
            multiline
          />
          <Field label="Organization" value={organizationName} onChangeText={setOrganizationName} />
          <Field label="Employee number" value={employeeCode} onChangeText={setEmployeeCode} />

          <HomeLeafButton
            label={busy ? 'Submitting…' : 'Submit request'}
            onPress={() => {
              if (!busy) {
                void onSubmit()
              }
            }}
            showPlay={false}
            fullWidth
          />
          {busy ? <ActivityIndicator color={PraaniTheme.primary} style={styles.spinner} /> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

function Field({
  label,
  value,
  onChangeText,
  multiline,
}: {
  label: string
  value: string
  onChangeText: (t: string) => void
  multiline?: boolean
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMulti]}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={PraaniTheme.muted}
        multiline={multiline}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HomeStudioTheme.canvas },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: PraaniTheme.ink,
    marginTop: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginTop: 8,
  },
  scroll: { padding: 20, paddingBottom: 48, alignSelf: 'center', width: '100%' },
  card: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: 16,
    gap: 14,
    ...PraaniTheme.shadowCard,
  },
  field: { gap: 6 },
  label: { fontFamily: HomeFonts.semiBold, fontSize: 13, color: PraaniTheme.sub },
  input: {
    backgroundColor: HomeStudioTheme.canvas,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  inputMulti: { minHeight: 96, textAlignVertical: 'top' },
  spinner: { marginTop: 8 },
})
