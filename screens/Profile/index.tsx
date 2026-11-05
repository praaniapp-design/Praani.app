import { phoneOtpEnabled } from '../../services/auth/phoneOtpFlags'
import { RenewalGiftCard } from '../../moment/next/components/RenewalGiftCard'
import * as React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'

import { AccountSection } from '../../components/billing/AccountSection'
import { MembershipPitchCard } from '../../components/billing/MembershipPitchCard'
import { EarbudsGiftRow } from '../../components/earbuds/promo/EarbudsGiftRow'
import { useEarbudsPromo } from '../../hooks/useEarbudsPromo'
import { HabitGlassCard } from '../../components/habits/HabitGlassCard'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { EyebrowType, HomeFonts, ScreenTitle } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { STRETCH_HOME_ENABLED } from '../../constants/stretchGate'
import { webMaxWidth } from '../../constants/responsive'
import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { useEntitlements } from '../../hooks/useEntitlements'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { normalizeClaimStatus } from '../../services/billing/claimRules'
import { fetchOwnHeadphoneClaim } from '../../services/billing/kitCheckout'
import { fetchMemberProfile } from '../../services/billing/memberAuth'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
import {
  formatMembershipValidUntil,
  planLabelFromPaymentPlan,
  resolveMembershipValidUntil,
} from '../../services/billing/membershipPeriod'
import {
  openPaymentReceipt,
  fetchBillingName,
  fetchLatestCapturedPayment,
  saveBillingName,
} from '../../services/billing/paymentReceipt'
import { BillingNameSheet } from '../../components/billing/BillingNameSheet'
import { logoutToWelcome } from '../../services/billing/sessionLogout'
import { persistor } from '../../redux/store'
import { GoogleReturn, isGoogleMemberUsername } from '../../services/auth/googleIdentity'
import { getSupabase } from '../../services/billing/supabase'
import { ProfileParamList, MainStackParamList } from '../../types'
import { showUserMessage } from '../../utils/showUserMessage'

const P = ProductCopy.profile
const M = ProductCopy.membership
const I = ProductCopy.install

type Props = {
  navigation: StackNavigationProp<ProfileParamList, 'ProfileScreen'>
}

type RowProps = {
  icon: IconName
  title: string
  subtitle?: string
  onPress: () => void
  isLast?: boolean
}

function ProfileRow({ icon, title, subtitle, onPress, isLast }: RowProps) {
  return (
    <Pressable
      style={[styles.row, isLast && styles.rowLast]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
    >
      <View style={styles.rowIcon}>
        <Icon name={icon} size={18} color={PraaniTheme.primary} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-forward" size={16} color={PraaniTheme.muted} />
    </Pressable>
  )
}

function headphoneSubtitle(rawStatus: string | null): string {
  if (!rawStatus) {
    return P.memberHeadphonesClaim
  }
  switch (normalizeClaimStatus(rawStatus)) {
    case 'pending':
      return P.memberHeadphonesPending
    case 'packed':
      return 'Packed'
    case 'shipped':
      return 'On its way'
    case 'delivered':
      return M.claimStatusDelivered
    default:
      return 'Claim cancelled'
  }
}

function MembershipStatusCard({
  planLabel,
  expiresLabel,
  claimStatus,
  hasReceipt,
  receiptBusy,
  onHeadphones,
  onReceipt,
  showKit,
}: {
  planLabel: string
  expiresLabel: string | null
  claimStatus: string | null
  hasReceipt: boolean
  receiptBusy: boolean
  onHeadphones: () => void
  onReceipt: () => void
  showKit: boolean
}): React.ReactElement {
  return (
    <View style={styles.statusHeroCard}>
      <View style={styles.statusHeader}>
        <View style={styles.planPill}>
          <Text style={styles.planPillText}>{planLabel}</Text>
        </View>
        <Text style={styles.statusActive}>
          {expiresLabel
            ? `${P.membershipStatus} · ${P.membershipExpiry} ${expiresLabel}`
            : P.membershipStatus}
        </Text>
      </View>

      <View style={styles.heroActionGrid}>
        {hasReceipt ? (
          <Pressable
            style={styles.heroActionButton}
            onPress={onReceipt}
            disabled={receiptBusy}
            accessibilityRole="button"
          >
            <View style={styles.heroActionIconCircle}>
              <Icon name="download-outline" size={20} color={PraaniTheme.primary} />
            </View>
            <View style={styles.heroActionTextWrap}>
              <Text style={styles.heroActionBtnTitle}>
                {receiptBusy ? M.opening : P.paymentReceipt}
              </Text>
              <Text style={styles.heroActionBtnSub}>{P.receiptDownload}</Text>
            </View>
          </Pressable>
        ) : null}

        {showKit ? (
          <Pressable
            style={styles.heroActionButton}
            onPress={onHeadphones}
            accessibilityRole="button"
          >
            <View style={styles.heroActionIconCircle}>
              <Icon name="headset-outline" size={20} color={PraaniTheme.primary} />
            </View>
            <View style={styles.heroActionTextWrap}>
              <Text style={styles.heroActionBtnTitle}>{P.memberHeadphones}</Text>
              <Text style={styles.heroActionBtnSub}>{headphoneSubtitle(claimStatus)}</Text>
            </View>
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const dispatch = useAppDispatch()
  const { isInstalled, isPhoneOrTablet, requestInstall, isIosDevice } = usePwaInstall()
  const { isPro, planExpiresAt, username, displayName, linkedEmail } = useEntitlements()
  const promo = useEarbudsPromo()
  const phoneTrust = useAppSelector(selectPhoneTrust)
  /** OTP-verified on this device (member or onboarding) — not the same as Pro. */
  const isSignedIn =
    phoneTrust.isTrustedOnThisInstall ||
    Boolean(username && username.replace(/\D/g, '').length === 10) ||
    isGoogleMemberUsername(username) ||
    Boolean(linkedEmail) ||
    isPro
  const rootNav = useNavigation()
  const [planCode, setPlanCode] = React.useState<string | null>(null)
  const [claimStatus, setClaimStatus] = React.useState<string | null>(null)
  const [hasReceipt, setHasReceipt] = React.useState(false)
  const [receiptBusy, setReceiptBusy] = React.useState(false)
  const [signOutOpen, setSignOutOpen] = React.useState(false)
  const [planLabel, setPlanLabel] = React.useState<string>(M.planStandard)
  const [expiresLabel, setExpiresLabel] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!isPro) {
      setClaimStatus(null)
      setPlanCode(null)
      setHasReceipt(false)
      setPlanLabel(M.planStandard)
      setExpiresLabel(null)
      return
    }
    // Fallback while payment details load — entitlement timestamp only.
    if (planExpiresAt != null) {
      setExpiresLabel(formatMembershipValidUntil(planExpiresAt))
    }
    void (async () => {
      const supabase = getSupabase()
      if (!supabase) {
        return
      }
      const [claim, payment, profile] = await Promise.all([
        fetchOwnHeadphoneClaim(supabase),
        fetchLatestCapturedPayment(supabase),
        fetchMemberProfile(supabase),
      ])
      setClaimStatus(claim?.status ?? null)
      setHasReceipt(Boolean(payment?.razorpayPaymentId))

      const plan =
        payment?.plan ??
        (profile.memberType === 'corporate'
          ? 'annual_corporate'
          : profile.memberType === 'test'
          ? 'annual_test'
          : 'annual_full')
      setPlanCode(plan)

      setPlanLabel(
        planLabelFromPaymentPlan(plan, {
          planCorporate: M.planCorporate,
          planStandard: M.planStandard,
          planTest: M.planTest,
        })
      )

      const validUntil = resolveMembershipValidUntil({
        plan,
        periodEnd: payment?.periodEnd ?? null,
        paidAt: payment?.paidAt ?? null,
      })

      if (validUntil) {
        setExpiresLabel(formatMembershipValidUntil(validUntil))
      } else if (planExpiresAt != null) {
        setExpiresLabel(formatMembershipValidUntil(planExpiresAt))
      } else {
        setExpiresLabel(null)
      }
    })()
  }, [isPro, planExpiresAt])

  const openMain = (): StackNavigationProp<MainStackParamList> =>
    (rootNav.getParent() as StackNavigationProp<MainStackParamList> | undefined) ??
    (rootNav as unknown as StackNavigationProp<MainStackParamList>)

  const [nameSheet, setNameSheet] = React.useState<null | 'download' | 'edit'>(null)
  const [nameDraft, setNameDraft] = React.useState('')
  const [nameBusy, setNameBusy] = React.useState(false)
  const [nameError, setNameError] = React.useState<string | null>(null)

  const download = async (
    supabase: NonNullable<ReturnType<typeof getSupabase>>,
    memberName: string,
    confirm: boolean
  ) => {
    await openPaymentReceipt(supabase, { memberName, confirmBillingName: confirm })
    showUserMessage(P.paymentReceipt, P.receiptSaved)
  }

  /** First download asks for the name on the receipt once; later downloads go straight through. */
  const onDownloadReceipt = async () => {
    setReceiptBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(M.errors.unavailable)
      }
      const state = await fetchBillingName(supabase)
      if (state.confirmed && state.name) {
        await download(supabase, state.name, false)
        return
      }
      setNameDraft(state.suggested ?? displayName?.trim() ?? '')
      setNameError(null)
      setNameSheet('download')
    } catch (e) {
      showUserMessage(P.paymentReceipt, e instanceof Error ? e.message : M.errors.receiptFailed)
    } finally {
      setReceiptBusy(false)
    }
  }

  // Preview-only QA (never on praani.app): localStorage praani_qa_name_sheet=1 opens the sheet.
  React.useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return
    try {
      if (/praani\.app$/.test(window.location.hostname)) return
      if (window.localStorage.getItem('praani_qa_name_sheet') === '1') {
        setNameDraft('Priya Raman')
        setNameSheet('download')
      }
    } catch {
      /* ignore */
    }
  }, [])

  const onEditReceiptName = async () => {
    const supabase = getSupabase()
    if (!supabase) return
    const state = await fetchBillingName(supabase)
    setNameDraft(state.name ?? state.suggested ?? displayName?.trim() ?? '')
    setNameError(null)
    setNameSheet('edit')
  }

  const onSubmitName = async (name: string) => {
    const supabase = getSupabase()
    if (!supabase) return
    setNameBusy(true)
    setNameError(null)
    try {
      if (nameSheet === 'edit') {
        await saveBillingName(supabase, name)
        setNameSheet(null)
        showUserMessage('Name on receipt', 'Saved. Your next receipt will use this name.')
      } else {
        await download(supabase, name, true)
        setNameSheet(null)
      }
    } catch (e) {
      setNameError(e instanceof Error ? e.message : M.errors.receiptFailed)
    } finally {
      setNameBusy(false)
    }
  }

  const openMembership = () => openMain().navigate('KitJoin')
  const openHeadphones = () => {
    if (isPro) {
      openMain().navigate('HeadphoneClaim')
    } else {
      openMembership()
    }
  }

  const showInstall = Platform.OS === 'web' && isPhoneOrTablet && !isInstalled

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#1D3A2E', 'rgba(11,20,17,0)']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 420 }}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{P.title}</Text>

          <EarbudsGiftRow state={promo} onPress={openHeadphones} />

          <AccountSection
            onJoinPress={isPro ? undefined : openMembership}
            onVerifyMobilePress={
              phoneOtpEnabled && !phoneTrust.isTrustedOnThisInstall
                ? () => openMain().navigate('KitJoin', { mode: 'verifyMobile' })
                : undefined
            }
          />

          {isPro ? (
            <>
              <Text style={styles.sectionLabel}>{P.membership}</Text>
              <MembershipStatusCard
                planLabel={planLabel}
                expiresLabel={expiresLabel}
                claimStatus={claimStatus}
                hasReceipt={hasReceipt}
                receiptBusy={receiptBusy}
                onHeadphones={openHeadphones}
                onReceipt={() => void onDownloadReceipt()}
                showKit={planCode === 'annual_corporate'}
              />
              {hasReceipt ? (
                <HabitGlassCard style={[styles.listCard, { marginTop: 12 }]}>
                  <ProfileRow
                    icon="create-outline"
                    title="Name on receipt"
                    subtitle="Edit the billing name printed on your receipt."
                    onPress={() => void onEditReceiptName()}
                    isLast
                  />
                </HabitGlassCard>
              ) : null}
            </>
          ) : (
            <MembershipPitchCard onJoin={openMembership} />
          )}

          {isPro ? (
            <View style={{ marginTop: 16 }}>
              <RenewalGiftCard />
            </View>
          ) : null}

          <Text style={styles.sectionLabel}>Your day</Text>
          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="sunny-outline"
              title="Work hours"
              subtitle="Start my day and Close my day follow your shift."
              onPress={() => openMain().navigate('Bookend', { kind: 'start' })}
            />
            <ProfileRow
              icon="pulse-outline"
              title="Check-in"
              subtitle="Ten seconds a day, with a weekly trend."
              onPress={() => openMain().navigate('EnergyCheckIn')}
            />
            <ProfileRow
              icon="analytics-outline"
              title="Wellbeing self-checks"
              subtitle="WHO-5 and PHQ-4. Honest scores, no diagnosis."
              onPress={() => openMain().navigate('SelfCheck')}
            />
            {STRETCH_HOME_ENABLED ? (
              <ProfileRow
                icon="body-outline"
                title="Desk stretches"
                subtitle="Six painted moves, eye and posture breaks."
                onPress={() => openMain().navigate('Stretches')}
              />
            ) : null}
            <ProfileRow
              icon="moon-outline"
              title="Sleep kit"
              subtitle="Wind-down, can't sleep, after a night shift."
              onPress={() => openMain().navigate('SleepKit')}
            />
            <ProfileRow
              icon="calendar-outline"
              title="Reminders"
              subtitle="Daily check-in and desk breaks, even when Praani is closed."
              onPress={() => openMain().navigate('Reminders')}
            />
            <ProfileRow
              icon="volume-high-outline"
              title="Voice language"
              subtitle="English. Hindi and Tamil are coming."
              onPress={() => openMain().navigate('VoiceLanguage')}
            />
            <ProfileRow
              icon="download-outline"
              title="Offline resets"
              subtitle="Save a few for no-signal commutes."
              onPress={() => openMain().navigate('Offline')}
              isLast
            />
          </HabitGlassCard>

          <Text style={styles.sectionLabel}>Privacy and help</Text>
          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="shield-checkmark-outline"
              title="Trust centre"
              subtitle="Privacy notice, your consent, security. Nothing goes to any employer."
              onPress={() => openMain().navigate('Trust')}
            />
            <ProfileRow
              icon="download-outline"
              title="Download or delete my data"
              subtitle="Get a copy of everything, or close your account."
              onPress={() => navigation.navigate('ManageDataScreen')}
            />
            <ProfileRow
              icon="help-circle-outline"
              title={P.support}
              subtitle="Questions about your plan or earbuds."
              onPress={() => openMain().navigate('Support')}
            />
            <ProfileRow
              icon="heart-outline"
              title="Talk to someone now"
              subtitle="Free helplines in India."
              onPress={() => openMain().navigate('GetHelp')}
              isLast
            />
          </HabitGlassCard>

          <Text style={styles.sectionLabel}>{P.app}</Text>
          <HabitGlassCard style={styles.listCard}>
            {!isPro && !isSignedIn ? (
              <ProfileRow
                icon="person-outline"
                title={P.signIn}
                subtitle={P.signInSubtitle}
                onPress={() => openMain().navigate('KitJoin', { mode: 'signIn' })}
              />
            ) : null}
            {showInstall ? (
              <ProfileRow
                icon="download-outline"
                title={isIosDevice ? I.addToHomeScreenCta : I.installApp}
                subtitle="One tap from your home screen."
                onPress={() => void requestInstall()}
              />
            ) : null}
            <ProfileRow
              icon="information-circle-outline"
              title={P.about}
              onPress={() => navigation.navigate('AboutScreen')}
              isLast
            />
          </HabitGlassCard>

          {isSignedIn ? (
            <Pressable
              onPress={() => setSignOutOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Log out"
              testID="profile-logout"
              style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.85 }]}
            >
              <Icon name="log-out-outline" size={18} color="#E9C98B" />
              <Text style={styles.logoutT}>Log out</Text>
            </Pressable>
          ) : null}

          <HabitGlassCard style={[styles.listCard, { marginTop: 28 }]}>
            <ProfileRow
              icon="trash-outline"
              title="Download or delete my data"
              subtitle="Copy, clear this phone, or delete your account."
              onPress={() => navigation.navigate('ManageDataScreen')}
              isLast
            />
          </HabitGlassCard>
        </ScrollView>
      </SafeAreaView>

      <BillingNameSheet
        visible={nameSheet != null}
        initialName={nameDraft}
        busy={nameBusy}
        error={nameError}
        submitLabel={nameSheet === 'edit' ? 'Save name' : 'Download receipt'}
        onSubmit={(n) => void onSubmitName(n)}
        onClose={() => setNameSheet(null)}
      />

      <ConfirmDialog
        visible={signOutOpen}
        title="Log out?"
        message="You'll leave Praani on this device. Sign in again with Google any time."
        confirmLabel="Log out"
        onCancel={() => setSignOutOpen(false)}
        onConfirm={() => {
          setSignOutOpen(false)
          void logoutToWelcome(dispatch).then(async () => {
            // Write the cleared state to storage before leaving the page.
            await persistor.flush().catch(() => undefined)
            if (Platform.OS === 'web' && typeof window !== 'undefined') {
              window.location.assign(GoogleReturn.signIn)
            }
          })
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  logoutBtn: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(233,201,139,.45)',
    backgroundColor: 'rgba(233,201,139,.06)',
  },
  logoutT: { color: '#E9C98B', fontFamily: 'Inter_600SemiBold', fontSize: 15, letterSpacing: 0.2 },
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 32 },
  title: {
    ...ScreenTitle,
    color: PraaniTheme.ink,
    marginTop: PraaniTheme.spacing.md,
    marginBottom: 16,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    marginTop: 6,
    marginBottom: PraaniTheme.spacing.xxl,
  },
  sectionLabel: {
    ...EyebrowType,
    color: PraaniTheme.muted,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 20,
  },
  listCard: {
    paddingHorizontal: 4,
    paddingVertical: 6,
    marginBottom: 18,
    borderColor: PraaniTheme.line,
    backgroundColor: 'rgba(238,243,238,0.06)',
  },
  statusHeroCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
    padding: PraaniTheme.spacing.lg,
    marginBottom: 22,
    gap: PraaniTheme.spacing.md,
    ...PraaniTheme.softCard,
  },
  statusHeader: {
    paddingHorizontal: 4,
    gap: 6,
  },
  heroActionGrid: {
    gap: 10,
  },
  heroActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(238,243,238,0.04)',
    padding: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
  },
  heroActionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: PraaniTheme.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroActionTextWrap: {
    flex: 1,
    gap: 2,
  },
  heroActionBtnTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  heroActionBtnSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  planPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: PraaniTheme.primaryLight,
  },
  planPillText: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.caption.fontSize,
    letterSpacing: 0.3,
    color: PraaniTheme.primary,
  },
  statusActive: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.sub,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: PraaniTheme.line,
    gap: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(238,243,238,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, gap: 2 },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  rowSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.muted,
  },
})
