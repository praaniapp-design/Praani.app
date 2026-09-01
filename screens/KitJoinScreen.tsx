import React, { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
  planFromMemberType,
  rupeesForPlan,
} from '../constants/MembershipPricing'
import type { MemberType } from '../constants/MembershipPricing'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useEntitlements } from '../hooks/useEntitlements'
import { setDisplayName, setUsername } from '../redux/billingSlice'
import { isValidIndianMobile, normalizeIndianMobile } from '../services/billing/indianPhone'
import { fetchMemberProfile, registerMember } from '../services/billing/memberAuth'
import {
  ensureKitAuthSession,
  refreshBillingEntitlements,
} from '../services/billing/runBillingSync'
import { getSupabase } from '../services/billing/supabase'
import {
  fetchCapturedKitPaymentId,
  fetchOwnHeadphoneClaim,
  startMembershipCheckout,
} from '../services/billing/kitCheckout'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'KitJoin'>
}

export function KitJoinScreen({ navigation }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const { isPro, planExpiresAt, username, displayName } = useEntitlements()
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState(displayName ?? '')
  const [mobile, setMobile] = useState(username ?? '')
  const [organization, setOrganization] = useState('')
  const [memberType, setMemberType] = useState<MemberType | null>(null)
  const [paid, setPaid] = useState(isPro)
  const [claimed, setClaimed] = useState(false)
  const [claimStatus, setClaimStatus] = useState<string | null>(null)

  const plan = planFromMemberType(memberType)
  const price = rupeesForPlan(plan)

  const refresh = useCallback(async () => {
    await ensureKitAuthSession()
    const supabase = getSupabase()
    if (!supabase) {
      return
    }
    const profile = await fetchMemberProfile(supabase)
    if (profile.fullName) {
      setName(profile.fullName)
    }
    if (profile.username) {
      setMobile(profile.username)
    }
    if (profile.organizationName) {
      setOrganization(profile.organizationName)
    }
    if (profile.memberType) {
      setMemberType(profile.memberType)
    }
    const paymentId = await fetchCapturedKitPaymentId(supabase)
    setPaid(Boolean(paymentId) || isPro)
    const claim = await fetchOwnHeadphoneClaim(supabase)
    setClaimed(Boolean(claim))
    setClaimStatus(claim?.status ?? null)
    await refreshBillingEntitlements(dispatch)
  }, [dispatch, isPro])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const onPay = async () => {
    if (name.trim().length < 2) {
      Alert.alert('Name', 'Enter your name.')
      return
    }
    if (!isValidIndianMobile(mobile)) {
      Alert.alert('Mobile', 'Enter a valid 10-digit Indian mobile number.')
      return
    }
    if (!organization.trim()) {
      Alert.alert('Organization', 'Enter your organization.')
      return
    }
    if (!memberType) {
      Alert.alert('Plan', 'Choose whether you are a corporate employee.')
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error('Membership is unavailable right now. Please try again later.')
      }
      const profile = await registerMember(supabase, {
        fullName: name.trim(),
        phone: mobile,
        organizationName: organization.trim(),
        memberType,
      })
      dispatch(setDisplayName(profile.fullName || name.trim()))
      dispatch(setUsername(profile.username || normalizeIndianMobile(mobile)))
      await startMembershipCheckout(supabase, memberType)
      setPaid(true)
      await refreshBillingEntitlements(dispatch)
      Alert.alert('Membership active', 'The full library is yours for a year.')
    } catch (e) {
      Alert.alert('Payment', e instanceof Error ? e.message : 'Payment failed')
    } finally {
      setBusy(false)
      void refresh()
    }
  }

  const expiresLabel =
    planExpiresAt != null
      ? new Date(planExpiresAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Unlock membership</Text>
        <Text style={styles.sub}>
          One year of the studio. Complimentary Bluetooth headphones after you join.
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {paid || isPro ? (
            <>
              <View style={styles.card}>
                <Text style={styles.step}>Membership</Text>
                <Text style={styles.ok}>Active{expiresLabel ? ` until ${expiresLabel}` : ''}</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.step}>Headphones</Text>
                <Text style={styles.body}>
                  Tell us where to send your complimentary Bluetooth headphones.
                </Text>
                {claimed ? (
                  <Text style={styles.ok}>Request submitted ({claimStatus ?? 'pending'})</Text>
                ) : (
                  <Pressable
                    style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
                    onPress={() => navigation.navigate('HeadphoneClaim')}
                  >
                    <LinearGradient
                      colors={[HabitTheme.accent, HabitTheme.accent]}
                      style={styles.btnGrad}
                    >
                      <Text style={styles.btnText}>Request headphones</Text>
                    </LinearGradient>
                  </Pressable>
                )}
              </View>
            </>
          ) : (
            <View style={styles.card}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={HabitTheme.textMuted}
                autoCapitalize="words"
              />
              <Text style={styles.label}>Mobile</Text>
              <TextInput
                style={styles.input}
                value={mobile}
                onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit Indian number"
                placeholderTextColor={HabitTheme.textMuted}
                keyboardType="number-pad"
                maxLength={10}
              />
              <Text style={styles.label}>Organization</Text>
              <TextInput
                style={styles.input}
                value={organization}
                onChangeText={setOrganization}
                placeholder="Organization name"
                placeholderTextColor={HabitTheme.textMuted}
                autoCapitalize="words"
              />

              <Pressable
                style={[styles.choice, memberType === 'corporate' && styles.choiceOn]}
                onPress={() => setMemberType('corporate')}
              >
                <View style={styles.choiceTop}>
                  <Text style={styles.choiceTitle}>Corporate employee</Text>
                  <View style={styles.offerPill}>
                    <Text style={styles.offerPillText}>50% off</Text>
                  </View>
                </View>
                <Text style={styles.choiceSub}>
                  ₹{MEMBERSHIP_CORPORATE_RUPEES.toLocaleString('en-IN')} / year
                </Text>
              </Pressable>
              <Pressable
                style={[styles.choice, memberType === 'other' && styles.choiceOn]}
                onPress={() => setMemberType('other')}
              >
                <Text style={styles.choiceTitle}>Other</Text>
                <Text style={styles.choiceSub}>
                  ₹{MEMBERSHIP_FULL_RUPEES.toLocaleString('en-IN')} / year
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.btn,
                  pressed && styles.pressed,
                  (!memberType || busy) && styles.btnOff,
                ]}
                onPress={() => void onPay()}
                disabled={busy || !memberType}
              >
                <LinearGradient
                  colors={[HabitTheme.accent, HabitTheme.accent]}
                  style={styles.btnGrad}
                >
                  {busy ? (
                    <ActivityIndicator color="#12241F" />
                  ) : (
                    <Text style={styles.btnText}>
                      {memberType
                        ? `Pay ₹${price.toLocaleString('en-IN')} · unlock`
                        : 'Choose a plan'}
                    </Text>
                  )}
                </LinearGradient>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HabitTheme.bg },
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: HabitTheme.text,
    marginTop: 8,
    letterSpacing: -0.4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: HabitTheme.textMuted,
    marginTop: 8,
  },
  scroll: { padding: 20, gap: 14, paddingBottom: 48 },
  card: {
    backgroundColor: HabitTheme.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    padding: 16,
    gap: 8,
  },
  step: { fontFamily: HomeFonts.bold, fontSize: 16, color: HabitTheme.text },
  body: { fontFamily: HomeFonts.medium, fontSize: 13, color: HabitTheme.textMuted, lineHeight: 18 },
  ok: { fontFamily: HomeFonts.bold, fontSize: 14, color: HabitTheme.accent, marginTop: 4 },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.textSecondary,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: HabitTheme.text,
  },
  choice: {
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
  },
  choiceOn: {
    borderColor: HabitTheme.accent,
    backgroundColor: HabitTheme.accentSoft,
  },
  choiceTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  choiceTitle: { fontFamily: HomeFonts.bold, fontSize: 15, color: HabitTheme.text },
  choiceSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
    marginTop: 4,
  },
  offerPill: {
    backgroundColor: '#1E6B57',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  offerPillText: { fontFamily: HomeFonts.bold, fontSize: 11, color: '#1C1917' },
  btn: { marginTop: 12, borderRadius: 999, overflow: 'hidden' },
  btnOff: { opacity: 0.55 },
  pressed: { opacity: 0.92 },
  btnGrad: { paddingVertical: 14, alignItems: 'center' },
  btnText: { fontFamily: HomeFonts.bold, fontSize: 15, color: '#12241F' },
})
