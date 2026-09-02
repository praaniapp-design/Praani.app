import * as React from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'

import { AccountSection } from '../../components/billing/AccountSection'
import { HabitGlassCard } from '../../components/habits/HabitGlassCard'
import { HomeEveningBackdrop } from '../../components/home/HomeEveningBackdrop'
import { BreatheSettingsSection } from '../../components/profile/BreatheSettingsSection'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'
import { AppConfig } from '../../constants/AppConfig'
import { HabitTheme } from '../../constants/HabitTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { webMaxWidth } from '../../constants/responsive'
import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { useAppDispatch } from '../../hooks'
import { useEntitlements } from '../../hooks/useEntitlements'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { resetHabits } from '../../redux/habitsSlice'
import { resetJourneys } from '../../redux/journeySlice'
import { reset } from '../../redux/meditationSlice'
import { resetYoga } from '../../redux/yogaSlice'
import { fetchOwnHeadphoneClaim } from '../../services/billing/kitCheckout'
import {
  openPaymentReceipt,
  fetchLatestCapturedPayment,
} from '../../services/billing/paymentReceipt'
import { logoutToWelcome } from '../../services/billing/sessionLogout'
import { getSupabase } from '../../services/billing/supabase'
import { ProfileParamList, MainStackParamList } from '../../types'
import { openURL } from '../../utils'

type Props = {
  navigation: StackNavigationProp<ProfileParamList, 'ProfileScreen'>
}

type RowProps = {
  icon: IconName
  title: string
  subtitle?: string
  onPress: () => void
  destructive?: boolean
  isLast?: boolean
}

type PendingAction = 'yoga' | 'all' | 'signout' | null

function ProfileRow({ icon, title, subtitle, onPress, destructive, isLast }: RowProps) {
  return (
    <Pressable
      style={[styles.row, isLast && styles.rowLast]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={[styles.rowIcon, destructive && styles.rowIconDestructive]}>
        <Icon
          name={icon}
          size={18}
          color={destructive ? HabitTheme.textSecondary : HabitTheme.accent}
        />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, destructive && styles.rowTitleDestructive]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-forward" size={16} color={HabitTheme.textMuted} />
    </Pressable>
  )
}

function membershipCopy(
  isPro: boolean,
  claimStatus: string | null
): { title: string; subtitle: string } {
  if (!isPro) {
    return {
      title: 'Unlock membership',
      subtitle: 'Yearly plan · complimentary Bluetooth headphones',
    }
  }
  if (claimStatus) {
    return {
      title: 'Headphones',
      subtitle:
        claimStatus === 'pending'
          ? 'Request submitted — we will be in touch'
          : `Request ${claimStatus}`,
    }
  }
  return {
    title: 'Complimentary headphones',
    subtitle: 'Request your Bluetooth headset',
  }
}

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const dispatch = useAppDispatch()
  const { isInstalled, requestInstall } = usePwaInstall()
  const { isPro } = useEntitlements()
  const rootNav = useNavigation()
  const [claimStatus, setClaimStatus] = React.useState<string | null>(null)
  const [hasReceipt, setHasReceipt] = React.useState(false)
  const [receiptBusy, setReceiptBusy] = React.useState(false)
  const [pending, setPending] = React.useState<PendingAction>(null)

  React.useEffect(() => {
    if (!isPro) {
      setClaimStatus(null)
      setHasReceipt(false)
      return
    }
    void (async () => {
      const supabase = getSupabase()
      if (!supabase) {
        return
      }
      const [claim, payment] = await Promise.all([
        fetchOwnHeadphoneClaim(supabase),
        fetchLatestCapturedPayment(supabase),
      ])
      setClaimStatus(claim?.status ?? null)
      setHasReceipt(Boolean(payment?.razorpayPaymentId))
    })()
  }, [isPro])

  const onDownloadReceipt = async () => {
    setReceiptBusy(true)
    try {
      const supabase = getSupabase()
      if (!supabase) {
        throw new Error('Membership is unavailable right now.')
      }
      await openPaymentReceipt(supabase)
    } catch (e) {
      console.warn('Receipt download failed', e)
    } finally {
      setReceiptBusy(false)
    }
  }

  const openMembership = () => {
    const main =
      (rootNav.getParent() as StackNavigationProp<MainStackParamList> | undefined) ??
      (rootNav as unknown as StackNavigationProp<MainStackParamList>)
    main.navigate('KitJoin')
  }

  const runPending = () => {
    const action = pending
    setPending(null)
    if (action === 'yoga') {
      dispatch(resetYoga())
      return
    }
    if (action === 'all') {
      dispatch(reset())
      dispatch(resetYoga())
      dispatch(resetJourneys())
      dispatch(resetHabits())
      return
    }
    if (action === 'signout') {
      void logoutToWelcome(dispatch)
    }
  }

  const confirmCopy =
    pending === 'yoga'
      ? {
          title: 'Clear yoga progress',
          message: 'Reset streaks, badges, and session history on this device?',
          confirmLabel: 'Clear yoga',
        }
      : pending === 'all'
      ? {
          title: 'Clear all data',
          message:
            'Delete practice history, habits, and journeys from this device? This cannot be undone.',
          confirmLabel: 'Clear all',
        }
      : {
          title: 'Sign out',
          message: 'You will return to the welcome screen.',
          confirmLabel: 'Sign out',
        }

  const handleInstall = () => {
    void requestInstall()
  }

  const showInstall = Platform.OS === 'web' && !isInstalled
  const membership = membershipCopy(isPro, claimStatus)

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#152034', '#0C101A', HabitTheme.bg]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <HomeEveningBackdrop />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.kicker}>YOU</Text>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Name, membership, and preferences</Text>

          <AccountSection />

          <Text style={styles.sectionLabel}>Membership</Text>
          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="person-outline"
              title={membership.title}
              subtitle={membership.subtitle}
              onPress={openMembership}
              isLast={!hasReceipt}
            />
            {hasReceipt ? (
              <ProfileRow
                icon="document-text-outline"
                title={receiptBusy ? 'Opening receipt…' : 'Payment receipt'}
                subtitle="Download for reimbursement"
                onPress={() => void onDownloadReceipt()}
                isLast
              />
            ) : null}
          </HabitGlassCard>

          <BreatheSettingsSection />

          <Text style={styles.sectionLabel}>App</Text>
          <HabitGlassCard style={styles.listCard}>
            {showInstall ? (
              <ProfileRow
                icon="download-outline"
                title="Add to Home Screen"
                subtitle="Open it like an app. Faster launch, full screen."
                onPress={handleInstall}
              />
            ) : null}
            <ProfileRow
              icon="shield-checkmark-outline"
              title="Privacy policy"
              onPress={() => openURL(AppConfig.privacyPolicyUrl)}
              isLast={false}
            />
            <ProfileRow
              icon="information-circle-outline"
              title="About"
              onPress={() => navigation.navigate('AboutScreen')}
              isLast
            />
          </HabitGlassCard>

          <Text style={styles.sectionLabel}>This device</Text>
          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="leaf-outline"
              title="Clear yoga progress"
              onPress={() => setPending('yoga')}
              destructive
            />
            <ProfileRow
              icon="trash-outline"
              title="Clear all data"
              onPress={() => setPending('all')}
              destructive
            />
            <ProfileRow
              icon="log-out-outline"
              title="Sign out"
              subtitle="Back to the start. You can browse again anytime."
              onPress={() => setPending('signout')}
              destructive
              isLast
            />
          </HabitGlassCard>
        </ScrollView>
      </SafeAreaView>

      <ConfirmDialog
        visible={pending != null}
        title={confirmCopy.title}
        message={confirmCopy.message}
        confirmLabel={confirmCopy.confirmLabel}
        onCancel={() => setPending(null)}
        onConfirm={runPending}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HabitTheme.bg },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HabitTheme.accent,
    marginTop: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: HabitTheme.text,
    letterSpacing: -0.6,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 4,
    marginBottom: 20,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    letterSpacing: 0.5,
    color: HabitTheme.textMuted,
    textTransform: 'uppercase',
    marginBottom: 12,
    marginTop: 4,
  },
  listCard: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: HabitTheme.hairline,
    gap: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDestructive: {
    backgroundColor: 'rgba(196, 137, 106, 0.16)',
  },
  rowText: { flex: 1, gap: 2 },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
  },
  rowTitleDestructive: { color: HabitTheme.textSecondary },
  rowSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
  },
})
