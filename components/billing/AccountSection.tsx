import React, { useEffect, useState } from 'react'
import { Alert, Platform, StyleSheet, Text, TextInput, View } from 'react-native'
import { Button, Divider, List } from 'react-native-paper'
import { useEntitlements } from '../../hooks/useEntitlements'
import { isBillingConfigured } from '../../services/billing/billingConfig'
import { getSupabase } from '../../services/billing/supabase'
import { startSubscriptionCheckout, openCustomerPortal } from '../../services/billing/checkout'
import { requestEmailLink } from '../../services/billing/linkEmail'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setDisplayName } from '../../redux/billingSlice'

export function AccountSection(): React.ReactElement | null {
  const dispatch = useAppDispatch()
  const {
    isConfigured,
    isPro,
    linkedEmail,
    lastSyncError,
    installId,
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

  const supabase = getSupabase()

  const onUpgrade = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      await startSubscriptionCheckout(supabase)
    } catch (e) {
      Alert.alert('Checkout', e instanceof Error ? e.message : 'Could not start checkout')
    } finally {
      setBusy(false)
    }
  }

  const onPortal = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      await openCustomerPortal(supabase)
    } catch (e) {
      Alert.alert(
        'Billing portal',
        e instanceof Error
          ? e.message
          : 'Open the Stripe customer portal from your desktop email receipt, or subscribe first.'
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
      Alert.alert(
        'Check your inbox',
        'We sent a confirmation link if this email is valid. After confirming, you can sign in on other devices.'
      )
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

  if (!bootstrapComplete) {
    return (
      <View style={styles.pad}>
        <Text style={styles.muted}>Preparing account…</Text>
      </View>
    )
  }

  return (
    <>
      <List.Subheader>Account & subscription</List.Subheader>
      <View style={styles.pad}>
        <Text style={styles.status}>{isPro ? 'Hey Linda+' : 'Free plan'}</Text>
        {lastSyncError ? <Text style={styles.warn}>{lastSyncError}</Text> : null}
        {linkedEmail ? <Text style={styles.muted}>Linked email: {linkedEmail}</Text> : null}
        {installId && Platform.OS === 'web' ? (
          <Text style={styles.mono} numberOfLines={1} ellipsizeMode="middle">
            Device id: {installId}
          </Text>
        ) : null}
      </View>
      {!isPro ? (
        <List.Item
          title="Upgrade to Hey Linda+"
          description="Unlock all content"
          onPress={onUpgrade}
          disabled={busy}
        />
      ) : (
        <List.Item
          title="Manage subscription"
          description="Update card or cancel in Stripe"
          onPress={onPortal}
          disabled={busy}
        />
      )}
      <List.Item title="Refresh subscription status" onPress={() => void refreshEntitlements()} />
      <Divider />
      <View style={styles.pad}>
        <Text style={styles.label}>Display name (this device)</Text>
        <TextInput
          style={styles.input}
          placeholder="How should we greet you?"
          placeholderTextColor="#888"
          value={nameInput}
          onChangeText={setNameInput}
          onSubmitEditing={onSaveDisplayName}
        />
        <Button mode="outlined" onPress={onSaveDisplayName} compact>
          Save name
        </Button>
      </View>
      <Divider />
      <View style={styles.pad}>
        <Text style={styles.label}>Link email (optional)</Text>
        <Text style={styles.hint}>
          Link an email to recover purchases if you reinstall the app or switch devices. You will
          confirm in your inbox.
        </Text>
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
          placeholderTextColor="#888"
          value={emailInput}
          onChangeText={setEmailInput}
        />
        <Button mode="contained-tonal" onPress={onLinkEmail} disabled={busy || !emailInput.trim()}>
          Send confirmation link
        </Button>
      </View>
      <Divider />
    </>
  )
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 16, paddingVertical: 8 },
  status: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  muted: { color: '#666', fontSize: 13, marginTop: 4 },
  warn: { color: '#c62828', fontSize: 13, marginTop: 4 },
  mono: {
    fontSize: 11,
    color: '#888',
    marginTop: 8,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  label: { fontWeight: '600', marginBottom: 6 },
  hint: { color: '#666', fontSize: 12, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    marginBottom: 10,
    fontSize: 16,
  },
})
