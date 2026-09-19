import * as React from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'

import { AccountSection } from '../../components/billing/AccountSection'
import { HabitGlassCard } from '../../components/habits/HabitGlassCard'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'
import { AppConfig } from '../../constants/AppConfig'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { webMaxWidth } from '../../constants/responsive'
import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { useEntitlements } from '../../hooks/useEntitlements'
import { usePwaInstall } from '../../hooks/usePwaInstall'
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
  fetchLatestCapturedPayment,
} from '../../services/billing/paymentReceipt'
import { logoutToWelcome } from '../../services/billing/sessionLogout'
import { getSupabase } from '../../services/billing/supabase'
import { ProfileParamList, MainStackParamList } from '../../types'
import { openURL } from '../../utils'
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

function headphoneSubtitle(claimStatus: string | null): string {
  if (!claimStatus) {
    return P.memberHeadphonesClaim
  }
  if (claimStatus === 'pending') {
    return P.memberHeadphonesPending
  }
  if (claimStatus === 'shipped') {
    return M.claimStatusShipped
  }
  if (claimStatus === 'delivered') {
    return M.claimStatusDelivered
  }
  return claimStatus.charAt(0).toUpperCase() + claimStatus.slice(1)
}

function MembershipPitchCard({ onJoin }: { onJoin: () => void }): React.ReactElement {
  return (
    <View style={styles.pitchCard}>
      <View style={styles.pitchHeaderRow}>
        <View style={styles.pitchIconWrap}>
          <Icon name="headset-outline" size={26} color={PraaniTheme.primary} />
        </View>
        <View style={styles.pitchBadge}>
          <Text style={styles.pitchBadgeText}>1-Year Studio Pass</Text>
        </View>
      </View>
      <Text style={styles.pitchTitle}>{P.pitchTitle}</Text>
      <Text style={styles.pitchBody}>{P.pitchBody}</Text>

      <View style={styles.pitchBenefits}>
        <Text style={styles.pitchBenefitItem}>
          ✓ Full Studio Library (Yoga, Breathe, Meditate, Walk)
        </Text>
        <Text style={styles.pitchBenefitItem}>✓ Free ANC Studio Headphones (Corporate Pass)</Text>
        <Text style={styles.pitchBenefitItem}>✓ Unlimited 12-Month Access</Text>
      </View>

      <Button label={P.joinCta} onPress={onJoin} fullWidth />
    </View>
  )
}

function MembershipStatusCard({
  planLabel,
  expiresLabel,
  claimStatus,
  hasReceipt,
  receiptBusy,
  onHeadphones,
  onReceipt,
}: {
  planLabel: string
  expiresLabel: string | null
  claimStatus: string | null
  hasReceipt: boolean
  receiptBusy: boolean
  onHeadphones: () => void
  onReceipt: () => void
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
              <Text style={styles.heroActionBtnSub}>Tax Invoice (PDF)</Text>
            </View>
          </Pressable>
        ) : null}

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
      </View>
    </View>
  )
}

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const dispatch = useAppDispatch()
  const { isInstalled, requestInstall } = usePwaInstall()
  const { isPro, planExpiresAt, username, displayName } = useEntitlements()
  const phoneTrust = useAppSelector(selectPhoneTrust)
  /** OTP-verified on this device (member or onboarding) — not the same as Pro. */
  const isSignedIn =
    phoneTrust.isTrustedOnThisInstall ||
    Boolean(username && username.replace(/\D/g, '').length === 10)
  const rootNav = useNavigation()
  const [claimStatus, setClaimStatus] = React.useState<string | null>(null)
  const [hasReceipt, setHasReceipt] = React.useState(false)
  const [receiptBusy, setReceiptBusy] = React.useState(false)
  const [signOutOpen, setSignOutOpen] = React.useState(false)
  const [planLabel, setPlanLabel] = React.useState<string>(M.planStandard)
  const [expiresLabel, setExpiresLabel] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!isPro) {
      setClaimStatus(null)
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

  const onDownloadReceipt = async () => {
    setReceiptBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error(M.errors.unavailable)
      }
      const memberName = displayName?.trim()
      if (!memberName || memberName.length < 2) {
        throw new Error(M.errors.receiptNameRequired)
      }
      await openPaymentReceipt(supabase, { memberName })
      showUserMessage(P.paymentReceipt, P.receiptSaved)
    } catch (e) {
      showUserMessage(P.paymentReceipt, e instanceof Error ? e.message : M.errors.receiptFailed)
    } finally {
      setReceiptBusy(false)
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

  const showInstall = Platform.OS === 'web' && !isInstalled

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{P.title}</Text>
          <Text style={styles.subtitle}>{P.subtitle}</Text>

          <AccountSection
            onJoinPress={isPro ? undefined : openMembership}
            onVerifyMobilePress={
              !phoneTrust.isTrustedOnThisInstall
                ? () => openMain().navigate('KitJoin', { mode: 'verifyMobile' })
                : undefined
            }
          />

          <Text style={styles.sectionLabel}>{P.membership}</Text>
          {isPro ? (
            <MembershipStatusCard
              planLabel={planLabel}
              expiresLabel={expiresLabel}
              claimStatus={claimStatus}
              hasReceipt={hasReceipt}
              receiptBusy={receiptBusy}
              onHeadphones={openHeadphones}
              onReceipt={() => void onDownloadReceipt()}
            />
          ) : (
            <MembershipPitchCard onJoin={openMembership} />
          )}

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
                title={I.installApp}
                onPress={() => void requestInstall()}
              />
            ) : null}
            <ProfileRow
              icon="help-circle-outline"
              title={P.support}
              subtitle={AppConfig.supportEmail}
              onPress={() => void openURL(`mailto:${AppConfig.supportEmail}`)}
            />
            <ProfileRow
              icon="information-circle-outline"
              title={P.about}
              onPress={() => navigation.navigate('AboutScreen')}
              isLast
            />
          </HabitGlassCard>

          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="trash-outline"
              title={P.manageData}
              subtitle={P.manageDataSubtitle}
              onPress={() => navigation.navigate('ManageDataScreen')}
              isLast={!isSignedIn}
            />
            {isSignedIn ? (
              <ProfileRow
                icon="log-out-outline"
                title={P.signOut}
                onPress={() => setSignOutOpen(true)}
                isLast
              />
            ) : null}
          </HabitGlassCard>
        </ScrollView>
      </SafeAreaView>

      <ConfirmDialog
        visible={signOutOpen}
        title={P.signOut}
        message={P.signOutConfirm}
        confirmLabel={P.signOut}
        onCancel={() => setSignOutOpen(false)}
        onConfirm={() => {
          setSignOutOpen(false)
          void logoutToWelcome(dispatch)
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: PraaniTheme.spacing.xl },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.display.fontSize,
    lineHeight: PraaniTheme.type.display.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    marginTop: PraaniTheme.spacing.md,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
    marginTop: 4,
    marginBottom: PraaniTheme.spacing.xl,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.caption.fontSize,
    letterSpacing: 0.6,
    color: PraaniTheme.muted,
    textTransform: 'uppercase',
    marginBottom: PraaniTheme.spacing.md,
    marginTop: PraaniTheme.spacing.xs,
  },
  listCard: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    marginBottom: 18,
  },
  pitchCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: PraaniTheme.spacing.xl,
    marginBottom: 18,
    gap: PraaniTheme.spacing.md,
    ...PraaniTheme.shadowCard,
  },
  pitchHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pitchBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: PraaniTheme.primaryLight,
  },
  pitchBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: PraaniTheme.primary,
  },
  pitchIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pitchTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.heading.fontSize,
    lineHeight: PraaniTheme.type.heading.lineHeight,
    color: PraaniTheme.ink,
  },
  pitchBody: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
  },
  pitchBenefits: {
    gap: 6,
    paddingVertical: 4,
  },
  pitchBenefitItem: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.ink,
    lineHeight: 18,
  },
  statusHeroCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: PraaniTheme.spacing.md,
    marginBottom: 18,
    gap: PraaniTheme.spacing.md,
    ...PraaniTheme.shadowCard,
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
    backgroundColor: PraaniTheme.primaryLight,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  heroActionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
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
    fontSize: 12,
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
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: PraaniTheme.border,
    gap: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: PraaniTheme.primaryLight,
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
