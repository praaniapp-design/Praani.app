import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { HabitTheme } from '../constants/HabitTheme'
import { HomeFonts } from '../constants/HomeTypography'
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

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Field
          label="Shipping address"
          value={shippingAddress}
          onChangeText={setShippingAddress}
          multiline
        />
        <Field label="Organization" value={organizationName} onChangeText={setOrganizationName} />
        <Field label="Employee number" value={employeeCode} onChangeText={setEmployeeCode} />

        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          onPress={() => void onSubmit()}
          disabled={busy}
        >
          <LinearGradient
            colors={[HabitTheme.accent, 'rgba(30, 107, 87, 1)']}
            style={styles.btnGrad}
          >
            {busy ? (
              <ActivityIndicator color="#12241F" />
            ) : (
              <Text style={styles.btnText}>Submit request</Text>
            )}
          </LinearGradient>
        </Pressable>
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
        placeholderTextColor={HabitTheme.textMuted}
        multiline={multiline}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HabitTheme.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: HabitTheme.text,
    marginTop: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: HabitTheme.textMuted,
    marginTop: 8,
  },
  scroll: { padding: 20, gap: 14, paddingBottom: 48 },
  field: { gap: 6 },
  label: { fontFamily: HomeFonts.semiBold, fontSize: 13, color: HabitTheme.textSecondary },
  input: {
    backgroundColor: HabitTheme.card,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.text,
  },
  inputMulti: { minHeight: 96, textAlignVertical: 'top' },
  btn: { marginTop: 8, borderRadius: 999, overflow: 'hidden' },
  pressed: { opacity: 0.92 },
  btnGrad: { paddingVertical: 15, alignItems: 'center' },
  btnText: { fontFamily: HomeFonts.bold, fontSize: 16, color: '#12241F' },
})
