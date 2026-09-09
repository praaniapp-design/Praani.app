import * as React from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'

import { AccountSection } from '../../components/billing/AccountSection'
import { HabitGlassCard } from '../../components/habits/HabitGlassCard'
import { Button } from '../../components/ui/Button'
import { BreatheSettingsSection } from '../../components/profile/BreatheSettingsSection'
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
import { useAppDispatch } from '../../hooks'
import { useEntitlements } from '../../hooks/useEntitlements'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { fetchOwnHeadphoneClaim } from '../../services/billing/kitCheckout'
import { fetchMemberProfile } from '../../services/billing/memberAuth'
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
      <View style={styles.pitchIconWrap}>
        <Icon name="headset-outline" size={26} color={PraaniTheme.primary} />
      </View>
      <Text style={styles.pitchTitle}>{P.pitchTitle}</Text>
      <Text style={styles.pitchBody}>{P.pitchBody}</Text>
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
    <HabitGlassCard style={styles.listCard}>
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
      <ProfileRow
        icon="headset-outline"
        title={P.memberHeadphones}
        subtitle={headphoneSubtitle(claimStatus)}
        onPress={onHeadphones}
        isLast={!hasReceipt}
      />
      {hasReceipt ? (
        <ProfileRow
          icon="download-outline"
          title={receiptBusy ? M.opening : P.paymentReceipt}
          subtitle={P.receiptDownload}
          onPress={onReceipt}
          isLast
        />
      ) : null}
    </HabitGlassCard>
  )
}

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const dispatch = useAppDispatch()
  const { isInstalled, requestInstall } = usePwaInstall()
  const { isPro, planExpiresAt } = useEntitlements()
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
      await openPaymentReceipt(supabase)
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

          <AccountSection onJoinPress={isPro ? undefined : openMembership} />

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

          <BreatheSettingsSection />

          <Text style={styles.sectionLabel}>{P.app}</Text>
          <HabitGlassCard style={styles.listCard}>
            {isPro ? (
              <ProfileRow
                icon="lock-closed"
                title={P.changePin}
                subtitle={P.changePinSubtitle}
                onPress={() => openMain().navigate('KitJoin', { mode: 'changePin' })}
              />
            ) : (
              <ProfileRow
                icon="person-outline"
                title={P.signIn}
                subtitle={P.signInSubtitle}
                onPress={() => openMain().navigate('KitJoin', { mode: 'signIn' })}
              />
            )}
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

          <Text style={styles.sectionLabel}>{P.legal}</Text>
          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="book-outline"
              title={P.terms}
              onPress={() => openMain().navigate('LegalDocument', { doc: 'terms' })}
            />
            <ProfileRow
              icon="shield-checkmark-outline"
              title={P.privacy}
              onPress={() => openMain().navigate('LegalDocument', { doc: 'privacy' })}
            />
            <ProfileRow
              icon="refresh"
              title={P.refund}
              onPress={() => openMain().navigate('LegalDocument', { doc: 'refund' })}
            />
            <ProfileRow
              icon="download-outline"
              title={P.shipping}
              onPress={() => openMain().navigate('LegalDocument', { doc: 'shipping' })}
            />
            <ProfileRow
              icon="heart-outline"
              title={P.health}
              onPress={() => openMain().navigate('LegalDocument', { doc: 'health' })}
              isLast
            />
          </HabitGlassCard>

          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="trash-outline"
              title={P.manageData}
              subtitle={P.manageDataSubtitle}
              onPress={() => navigation.navigate('ManageDataScreen')}
            />
            <ProfileRow
              icon="log-out-outline"
              title={P.signOut}
              onPress={() => setSignOutOpen(true)}
              isLast
            />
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
  statusHeader: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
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
