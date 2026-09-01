import React, { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native'
import { HabitGlassCard } from '../habits/HabitGlassCard'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useEntitlements } from '../../hooks/useEntitlements'
import { requestEmailLink } from '../../services/billing/linkEmail'
import { getSupabase } from '../../services/billing/supabase'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Optional account link so streaks and history follow the user across devices.
 */
export function SaveProgressCard(): React.ReactElement | null {
  const { isConfigured, linkedEmail } = useEntitlements()
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)

  if (!isConfigured) {
    return null
  }

  if (linkedEmail) {
    return (
      <HabitGlassCard style={styles.card}>
        <Text style={styles.label}>Progress saved</Text>
        <Text style={styles.body}>
          Linked to {linkedEmail}. Sign in with this on any device to pick up where you left off.
        </Text>
      </HabitGlassCard>
    )
  }

  const onGoogle = async () => {
    const supabase = getSupabase()
    if (!supabase) {
      return
    }
    setGoogleBusy(true)
    try {
      const redirectTo =
        Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : undefined
      const { error } = await supabase.auth.linkIdentity({
        provider: 'google',
        ...(redirectTo ? { options: { redirectTo } } : {}),
      })
      if (error) {
        throw new Error(error.message)
      }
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
    if (!supabase) {
      return
    }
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
    <HabitGlassCard style={styles.card}>
      <Text style={styles.label}>Save your progress</Text>
      <Text style={styles.body}>
        Connect an account so streaks and history follow you across devices — free, no password
        needed.
      </Text>

      <Pressable
        style={styles.googleBtn}
        onPress={onGoogle}
        disabled={googleBusy}
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
      >
        {googleBusy ? (
          <ActivityIndicator color="#12241F" />
        ) : (
          <Text style={styles.googleBtnText}>Continue with Google</Text>
        )}
      </Pressable>

      <Text style={styles.orLabel}>or use email</Text>

      {sent ? (
        <Text style={styles.body}>Check {email.trim()} for a sign-in link.</Text>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={HabitTheme.textMuted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            onSubmitEditing={onSendMagicLink}
          />
          <Pressable
            style={styles.secondaryBtn}
            onPress={onSendMagicLink}
            disabled={sending}
            accessibilityRole="button"
            accessibilityLabel="Send sign-in link"
          >
            {sending ? (
              <ActivityIndicator color={HabitTheme.text} />
            ) : (
              <Text style={styles.secondaryBtnText}>Send sign-in link</Text>
            )}
          </Pressable>
        </>
      )}
    </HabitGlassCard>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginBottom: 16,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: HabitTheme.text,
    marginBottom: 6,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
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
    color: '#12241F',
  },
  orLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
    textAlign: 'center',
    marginBottom: 12,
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
    marginBottom: 8,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.text,
  },
})
