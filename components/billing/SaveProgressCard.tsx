import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { useEntitlements } from '../../hooks/useEntitlements'
import { requestEmailLink } from '../../services/billing/linkEmail'
import { getSupabase } from '../../services/billing/supabase'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * "Profile creation" for the free, frictionless auth model: every install
 * already has an anonymous Supabase user (see bootstrapBilling). This card
 * lets that anonymous account become permanent — Google sign-in first,
 * email magic link as a fallback — so streaks and history follow the user
 * across devices via cross-device sync.
 */
export function SaveProgressCard(): React.ReactElement | null {
  const { isConfigured, linkedEmail } = useEntitlements()
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)

  if (!isConfigured) return null

  if (linkedEmail) {
    return (
      <View style={styles.card}>
        <Text style={styles.label}>Progress saved</Text>
        <Text style={styles.body}>
          Linked to {linkedEmail}. Sign in with this on any device to pick up right where you left
          off.
        </Text>
      </View>
    )
  }

  const onGoogle = async () => {
    const supabase = getSupabase()
    if (!supabase) return
    setGoogleBusy(true)
    try {
      const redirectTo =
        Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : undefined
      const { error } = await supabase.auth.linkIdentity({
        provider: 'google',
        ...(redirectTo ? { options: { redirectTo } } : {}),
      })
      if (error) throw new Error(error.message)
    } catch (e) {
      Alert.alert('Could not connect Google', e instanceof Error ? e.message : String(e))
      setGoogleBusy(false)
    }
  }

  const onSendMagicLink = async () => {
    const trimmed = email.trim()
    if (!EMAIL_RE.test(trimmed)) {
      Alert.alert('Enter a valid email', 'Please double-check your email address.')
      return
    }
    const supabase = getSupabase()
    if (!supabase) return
    setSending(true)
    try {
      await requestEmailLink(supabase, trimmed)
      setSent(true)
    } catch (e) {
      Alert.alert('Could not send link', e instanceof Error ? e.message : String(e))
    } finally {
      setSending(false)
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Save your progress</Text>
      <Text style={styles.body}>
        Connect an account so your streaks and history follow you across devices — free, no password
        needed.
      </Text>

      <TouchableOpacity
        style={styles.googleBtn}
        onPress={onGoogle}
        disabled={googleBusy}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
      >
        {googleBusy ? (
          <ActivityIndicator color="#0A0B14" />
        ) : (
          <Text style={styles.googleBtnText}>Continue with Google</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.orLabel}>or use email</Text>

      {sent ? (
        <Text style={styles.body}>Check {email.trim()} for a sign-in link.</Text>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="#8A8FA3"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            onSubmitEditing={onSendMagicLink}
          />
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={onSendMagicLink}
            disabled={sending}
            accessibilityRole="button"
            accessibilityLabel="Send sign-in link"
          >
            {sending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.secondaryBtnText}>Send sign-in link</Text>
            )}
          </TouchableOpacity>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 20,
    marginBottom: 16,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 6,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#A1A1B5',
    lineHeight: 18,
    marginBottom: 14,
  },
  googleBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginBottom: 14,
  },
  googleBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#0A0B14',
  },
  orLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: '#8A8FA3',
    textAlign: 'center',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
})
