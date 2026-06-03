import React, { useEffect, useState } from 'react'
import { Alert, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useEntitlements } from '../../hooks/useEntitlements'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setDisplayName } from '../../redux/billingSlice'
import { getSupabase } from '../../services/billing/supabase'
import { openCustomerPortal } from '../../services/billing/checkout'
import { requestEmailLink } from '../../services/billing/linkEmail'
import { usePaywall } from './BillingPaywallProvider'
import { Icon } from '../ui/Icon'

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
      <View style={styles.card}>
        <Text style={styles.muted}>Preparing account…</Text>
      </View>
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

  const initials = (displayName?.trim() || 'HL').slice(0, 2).toUpperCase()

  return (
    <View style={[styles.card, isPro && styles.cardPro]}>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, isPro && styles.avatarPro]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.status}>{isPro ? 'Hey Linda+ Member' : 'Free plan'}</Text>
          {isPro ? (
            <Text style={styles.memberSub}>Full studio access · all modalities</Text>
          ) : (
            <Text style={styles.memberSub}>Upgrade for unlimited sessions</Text>
          )}
        </View>
        {isPro ? <Icon name="checkmark-circle" size={28} color={AppTheme.hub.journeyGold} /> : null}
      </View>

      {lastSyncError ? <Text style={styles.warn}>{lastSyncError}</Text> : null}
      {linkedEmail ? <Text style={styles.muted}>Linked: {linkedEmail}</Text> : null}

      {!isPro ? (
        <TouchableOpacity style={styles.primaryBtn} onPress={onUpgrade} disabled={busy}>
          <Text style={styles.primaryBtnText}>Start 7-day free trial</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => void onPortal()}
          disabled={busy}
        >
          <Text style={styles.secondaryBtnText}>Manage subscription</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.linkBtn} onPress={() => void refreshEntitlements()}>
        <Text style={styles.linkBtnText}>Refresh subscription status</Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      <Text style={styles.label}>Display name</Text>
      <TextInput
        style={styles.input}
        placeholder="How should we greet you?"
        placeholderTextColor={AppTheme.hub.textMuted}
        value={nameInput}
        onChangeText={setNameInput}
        onSubmitEditing={onSaveDisplayName}
      />
      <TouchableOpacity style={styles.secondaryBtn} onPress={onSaveDisplayName}>
        <Text style={styles.secondaryBtnText}>Save name</Text>
      </TouchableOpacity>

      <Text style={[styles.label, styles.labelSpaced]}>Link email (optional)</Text>
      <Text style={styles.hint}>
        Recover purchases on new devices after confirming in your inbox.
      </Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="you@example.com"
        placeholderTextColor={AppTheme.hub.textMuted}
        value={emailInput}
        onChangeText={setEmailInput}
      />
      <TouchableOpacity
        style={styles.secondaryBtn}
        onPress={() => void onLinkEmail()}
        disabled={busy || !emailInput.trim()}
      >
        <Text style={styles.secondaryBtnText}>Send confirmation link</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    padding: 20,
    marginBottom: 16,
    ...AppTheme.shadows.card,
  },
  cardPro: {
    borderColor: AppTheme.hub.journeyGold,
    borderWidth: 2,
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
    backgroundColor: '#F0EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPro: {
    backgroundColor: '#FFFBEB',
  },
  avatarText: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: AppTheme.hub.text,
  },
  headerText: { flex: 1 },
  status: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: AppTheme.hub.text,
  },
  memberSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginTop: 2,
  },
  muted: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textMuted,
    marginBottom: 8,
  },
  warn: {
    color: '#c62828',
    fontSize: 13,
    marginBottom: 8,
  },
  primaryBtn: {
    backgroundColor: AppTheme.colors.brand.primary,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#fff',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.text,
  },
  linkBtn: { paddingVertical: 10, alignItems: 'center' },
  linkBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: AppTheme.colors.modality.meditate,
  },
  divider: {
    height: 1,
    backgroundColor: AppTheme.hub.borderLight,
    marginVertical: 16,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: AppTheme.hub.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  labelSpaced: { marginTop: 4 },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.hub.textSecondary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: AppTheme.hub.text,
    marginBottom: 4,
  },
})
