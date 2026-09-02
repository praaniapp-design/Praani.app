import React, { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
  planFromMemberType,
  rupeesForPlan,
} from '../constants/MembershipPricing'
import type { MemberType } from '../constants/MembershipPricing'
import { webMaxWidth } from '../constants/responsive'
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
import { openPaymentReceipt } from '../services/billing/paymentReceipt'
import type { MainStackParamList } from '../types'
import { showUserMessage } from '../utils/showUserMessage'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'KitJoin'>
}

export function KitJoinScreen({ navigation }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const { isPro, planExpiresAt, username, displayName } = useEntitlements()
  const [busy, setBusy] = useState(false)
  const [receiptBusy, setReceiptBusy] = useState(false)
  const [showPaySuccess, setShowPaySuccess] = useState(false)
  const [name, setName] = useState(displayName ?? '')
  const [mobile, setMobile] = useState(username ?? '')
  const [organization, setOrganization] = useState('')
  const [memberType, setMemberType] = useState<MemberType | null>(null)
  const [paid, setPaid] = useState(isPro)
  const [claimed, setClaimed] = useState(false)
  const [claimStatus, setClaimStatus] = useState<string | null>(null)
  const [payError, setPayError] = useState<string | null>(null)

  const plan = planFromMemberType(memberType)
  const price = rupeesForPlan(plan)

  const refresh = useCallback(async () => {
    try {
      await ensureKitAuthSession()
    } catch {
      /* register flow creates its own session */
    }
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

  const onDownloadReceipt = async () => {
    setReceiptBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error('Membership is unavailable right now.')
      }
      await openPaymentReceipt(supabase, {
        memberName: name.trim(),
        organizationName: organization.trim(),
      })
    } catch (e) {
      showUserMessage('Receipt', e instanceof Error ? e.message : 'Could not open receipt')
    } finally {
      setReceiptBusy(false)
    }
  }

  const onPay = async () => {
    setPayError(null)
    if (name.trim().length < 2) {
      const msg = 'Enter your name.'
      setPayError(msg)
      showUserMessage('Name', msg)
      return
    }
    if (!isValidIndianMobile(mobile)) {
      const msg = 'Enter a valid 10-digit Indian mobile number.'
      setPayError(msg)
      showUserMessage('Mobile', msg)
      return
    }
    if (!organization.trim()) {
      const msg = 'Enter your organization.'
      setPayError(msg)
      showUserMessage('Organization', msg)
      return
    }
    if (!memberType) {
      const msg = 'Tap Corporate employee or Other to choose a plan.'
      setPayError(msg)
      showUserMessage('Plan', msg)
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
      setShowPaySuccess(true)
      await refreshBillingEntitlements(dispatch)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Payment failed'
      setPayError(msg)
      showUserMessage('Payment', msg)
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

  const showMemberState = paid || isPro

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
        <ScrollView
          contentContainerStyle={[styles.scroll, webMaxWidth(560)]}
          keyboardShouldPersistTaps="handled"
        >
          {showMemberState ? (
            <>
              {showPaySuccess ? (
                <View style={styles.card}>
                  <Text style={styles.successTitle}>Membership active</Text>
                  <Text style={styles.body}>
                    The full library is yours for a year. Save your receipt for reimbursement.
                  </Text>
                  <HomeLeafButton
                    label={receiptBusy ? 'Opening receipt…' : 'Download receipt'}
                    onPress={() => {
                      if (!receiptBusy) {
                        void onDownloadReceipt()
                      }
                    }}
                    showPlay={false}
                    fullWidth
                  />
                  {!claimed ? (
                    <Pressable
                      style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
                      onPress={() => navigation.navigate('HeadphoneClaim')}
                    >
                      <Text style={styles.secondaryBtnText}>Claim free headphones</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.card}>
                <Text style={styles.step}>Membership</Text>
                <Text style={styles.ok}>Active{expiresLabel ? ` until ${expiresLabel}` : ''}</Text>
                {!showPaySuccess ? (
                  <HomeLeafButton
                    label={receiptBusy ? 'Opening receipt…' : 'Download payment receipt'}
                    onPress={() => {
                      if (!receiptBusy) {
                        void onDownloadReceipt()
                      }
                    }}
                    showPlay={false}
                    fullWidth
                  />
                ) : null}
              </View>

              <View style={styles.card}>
                <Text style={styles.step}>Headphones</Text>
                <Text style={styles.body}>
                  Tell us where to send your complimentary Bluetooth headphones.
                </Text>
                {claimed ? (
                  <Text style={styles.ok}>Request submitted ({claimStatus ?? 'pending'})</Text>
                ) : (
                  <HomeLeafButton
                    label="Request headphones"
                    onPress={() => navigation.navigate('HeadphoneClaim')}
                    showPlay={false}
                    fullWidth
                  />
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
                placeholderTextColor={PraaniTheme.muted}
                autoCapitalize="words"
              />
              <Text style={styles.label}>Mobile</Text>
              <TextInput
                style={styles.input}
                value={mobile}
                onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit Indian number"
                placeholderTextColor={PraaniTheme.muted}
                keyboardType="number-pad"
                maxLength={10}
              />
              <Text style={styles.label}>Organization</Text>
              <TextInput
                style={styles.input}
                value={organization}
                onChangeText={setOrganization}
                placeholder="Organization name"
                placeholderTextColor={PraaniTheme.muted}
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

              <HomeLeafButton
                label={
                  busy
                    ? 'Processing…'
                    : memberType
                    ? `Pay ₹${price.toLocaleString('en-IN')} · unlock`
                    : 'Choose a plan above'
                }
                onPress={() => {
                  if (!busy) {
                    void onPay()
                  }
                }}
                showPlay={false}
                fullWidth
              />
              {payError ? <Text style={styles.payError}>{payError}</Text> : null}
              {busy ? (
                <ActivityIndicator color={PraaniTheme.primary} style={styles.spinner} />
              ) : null}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HomeStudioTheme.canvas },
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
    marginTop: 8,
    letterSpacing: -0.4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginTop: 8,
  },
  scroll: { padding: 20, gap: 14, paddingBottom: 48, alignSelf: 'center', width: '100%' },
  card: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: 16,
    gap: 8,
    ...PraaniTheme.shadowCard,
  },
  successTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: PraaniTheme.primary,
  },
  step: { fontFamily: HomeFonts.bold, fontSize: 16, color: PraaniTheme.ink },
  body: { fontFamily: HomeFonts.medium, fontSize: 13, color: PraaniTheme.sub, lineHeight: 18 },
  ok: { fontFamily: HomeFonts.bold, fontSize: 14, color: PraaniTheme.primary, marginTop: 4 },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: HomeStudioTheme.canvas,
  },
  choice: {
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
  },
  choiceOn: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primaryLight,
  },
  choiceTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  choiceTitle: { fontFamily: HomeFonts.bold, fontSize: 15, color: PraaniTheme.ink },
  choiceSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginTop: 4,
  },
  offerPill: {
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  offerPillText: { fontFamily: HomeFonts.bold, fontSize: 11, color: '#FFFFFF' },
  secondaryBtn: {
    marginTop: 8,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PraaniTheme.primary,
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: PraaniTheme.primary,
  },
  pressed: { opacity: 0.92 },
  spinner: { marginTop: 8 },
  payError: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#B42318',
    marginTop: 10,
    lineHeight: 18,
  },
})
