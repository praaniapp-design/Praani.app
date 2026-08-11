import React, { useEffect, useState } from 'react'
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { HabitGlassCard } from '../habits/HabitGlassCard'
import { Icon } from '../ui/Icon'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useEntitlements } from '../../hooks/useEntitlements'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setDisplayName } from '../../redux/billingSlice'
import { getSupabase } from '../../services/billing/supabase'
import { openCustomerPortal } from '../../services/billing/checkout'
import { requestEmailLink } from '../../services/billing/linkEmail'
import { usePaywall } from './BillingPaywallProvider'

export function ProfileSubscriptionCard(): React.ReactElement | null {
  const dispatch = useAppDispatch()
  const { openPaywall } = usePaywall()
  const {
    isConfigured,
    isPro,
    linkedEmail,
    lastSyncError,
    refreshEntitlements,
    bootstrapComplete,
    displayName,
  } = useEntitlements()
  const [emailInput, setEmailInput] = useState('')
  const [nameInput, setNameInput] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (displayName) setNameInput(displayName)
  }, [displayName])

  if (!isConfigured) return null
  if (!bootstrapComplete) {
    return (
      <HabitGlassCard style={styles.card}>
        <Text style={styles.muted}>Preparing account…</Text>
      </HabitGlassCard>
    )
  }

  const supabase = getSupabase()

  const onUpgrade = () => openPaywall()

  const onPortal = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      await openCustomerPortal(supabase)
    } catch (e) {
      Alert.alert(
        'Billing',
        e instanceof Error ? e.message : 'Open the billing portal from your subscription email.'
      )
    } finally {
      setBusy(false)
    }
  }

  const onLinkEmail = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      await requestEmailLink(supabase, emailInput)
      Alert.alert('Check your inbox', 'We sent a confirmation link if this email is valid.')
      setEmailInput('')
      await refreshEntitlements()
    } catch (e) {
      Alert.alert('Email', e instanceof Error ? e.message : 'Could not link email')
    } finally {
      setBusy(false)
    }
  }

  const onSaveDisplayName = () => {
    const n = nameInput.trim()
    dispatch(setDisplayName(n.length ? n : null))
    Alert.alert('Saved', 'Your display name is stored on this device.')
  }

  const initialsSource = displayName?.trim()
  const initials = initialsSource ? initialsSource.slice(0, 2).toUpperCase() : '?'

  return (
    <HabitGlassCard style={[styles.card, isPro && styles.cardPro]} accentEdge>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, isPro && styles.avatarPro]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.status}>{isPro ? 'Pro member' : 'Free plan'}</Text>
          {isPro ? (
            <Text style={styles.memberSub}>Full studio access · all modalities</Text>
          ) : (
            <Text style={styles.memberSub}>Upgrade for unlimited sessions</Text>
          )}
        </View>
        {isPro ? <Icon name="checkmark-circle" size={28} color="#F4B23E" /> : null}
      </View>

      {lastSyncError ? <Text style={styles.warn}>{lastSyncError}</Text> : null}
      {linkedEmail ? <Text style={styles.muted}>Linked: {linkedEmail}</Text> : null}

      {!isPro ? (
        <Pressable style={styles.primaryBtn} onPress={onUpgrade} disabled={busy}>
          <Text style={styles.primaryBtnText}>Start 7-day free trial</Text>
        </Pressable>
      ) : (
        <Pressable style={styles.secondaryBtn} onPress={() => void onPortal()} disabled={busy}>
          <Text style={styles.secondaryBtnText}>Manage subscription</Text>
        </Pressable>
      )}

      <Pressable style={styles.linkBtn} onPress={() => void refreshEntitlements()}>
        <Text style={styles.linkBtnText}>Refresh subscription status</Text>
      </Pressable>

      <View style={styles.divider} />

      <Text style={styles.label}>Display name</Text>
      <TextInput
        style={styles.input}
        placeholder="Optional — used in greetings"
        placeholderTextColor={HabitTheme.textMuted}
        value={nameInput}
        onChangeText={setNameInput}
        onSubmitEditing={onSaveDisplayName}
      />
      <Pressable style={styles.secondaryBtn} onPress={onSaveDisplayName}>
        <Text style={styles.secondaryBtnText}>Save name</Text>
      </Pressable>

      <Text style={[styles.label, styles.labelSpaced]}>Link email (optional)</Text>
      <Text style={styles.hint}>
        Recover purchases on new devices after confirming in your inbox.
      </Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="you@example.com"
        placeholderTextColor={HabitTheme.textMuted}
        value={emailInput}
        onChangeText={setEmailInput}
      />
      <Pressable
        style={styles.secondaryBtn}
        onPress={() => void onLinkEmail()}
        disabled={busy || !emailInput.trim()}
      >
        <Text style={styles.secondaryBtnText}>Send confirmation link</Text>
      </Pressable>
    </HabitGlassCard>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginBottom: 16,
  },
  cardPro: {
    borderColor: 'rgba(244,178,62,0.45)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPro: {
    backgroundColor: 'rgba(244,178,62,0.18)',
  },
  avatarText: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
  },
  headerText: { flex: 1 },
  status: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
  },
  memberSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textSecondary,
    marginTop: 2,
  },
  muted: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
    marginBottom: 8,
  },
  warn: {
    color: '#F87171',
    fontSize: 13,
    marginBottom: 8,
  },
  primaryBtn: {
    backgroundColor: HabitTheme.accent,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#0A0B14',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.text,
  },
  linkBtn: { paddingVertical: 10, alignItems: 'center' },
  linkBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.accent,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: HabitTheme.hairline,
    marginVertical: 16,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: HabitTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  labelSpaced: { marginTop: 12 },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textSecondary,
    marginBottom: 8,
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
    marginBottom: 4,
  },
})
