/**
 * Passwordless 6-digit Email OTP panel for non-Google emails.
 * Uses Supabase Auth signInWithOtp + verifyOtp({ email, token, type: 'email' }).
 */
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native'
import Theme from '../../constants/theme'
import { ProductCopy } from '../../constants/ProductCopy'
import { PressScale, Text } from '../ds'
import {
  isValidEmail,
  isValidEmailOtpCode,
  normalizeEmail,
  normalizeEmailOtpCode,
  sendEmailOtp,
  verifyEmailOtp,
} from '../../services/auth/emailOtp'
import { toUserFacingError } from '../../utils/userFacingError'

const C = Theme.color
const E = ProductCopy.emailOtp
const RESEND_COOLDOWN_SEC = 60

type Props = {
  disabled?: boolean
  preview?: boolean
  onVerified?: () => void
}

export function EmailOtpPanel({
  disabled = false,
  preview = false,
  onVerified,
}: Props): React.ReactElement {
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleSend = async () => {
    if (busy || disabled || preview) return
    const normalized = normalizeEmail(email)
    if (!isValidEmail(normalized)) {
      setError(E.invalidEmail)
      return
    }
    setError(null)
    setBusy(true)
    try {
      await sendEmailOtp(normalized)
      setEmail(normalized)
      setCode('')
      setStep('code')
      setCooldown(RESEND_COOLDOWN_SEC)
    } catch (e) {
      setError(toUserFacingError(e, E.sendFailed))
    } finally {
      setBusy(false)
    }
  }

  const handleResend = async () => {
    if (busy || disabled || preview || cooldown > 0) return
    setError(null)
    setBusy(true)
    try {
      await sendEmailOtp(email)
      setCooldown(RESEND_COOLDOWN_SEC)
    } catch (e) {
      setError(toUserFacingError(e, E.sendFailed))
    } finally {
      setBusy(false)
    }
  }

  const handleVerify = async () => {
    if (busy || disabled || preview) return
    const cleanCode = normalizeEmailOtpCode(code)
    if (!isValidEmailOtpCode(cleanCode)) {
      setError(E.invalidCode)
      return
    }
    setError(null)
    setBusy(true)
    try {
      await verifyEmailOtp(email, cleanCode)
      onVerified?.()
    } catch (e) {
      setError(toUserFacingError(e, E.verifyFailed))
    } finally {
      setBusy(false)
    }
  }

  if (step === 'email') {
    return (
      <View style={styles.root} testID="email-otp-panel">
        <Text variant="caption" tone="secondary" style={styles.label}>
          {E.emailLabel}
        </Text>
        <TextInput
          value={email}
          onChangeText={(text) => {
            setEmail(text)
            if (error) setError(null)
          }}
          placeholder={E.emailPlaceholder}
          placeholderTextColor={C.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          editable={!busy && !disabled}
          onSubmitEditing={() => {
            void handleSend()
          }}
          style={styles.input}
          accessibilityLabel={E.emailLabel}
          testID="email-otp-input"
        />

        {error ? (
          <Text variant="caption" style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}

        <PressScale
          onPress={() => {
            void handleSend()
          }}
          disabled={busy || disabled}
          accessibilityLabel={E.sendCode}
          testID="email-otp-send"
          style={styles.primaryBtn}
        >
          {busy ? (
            <ActivityIndicator color={C.bg} />
          ) : (
            <Text variant="body" style={styles.primaryBtnLabel}>
              {E.sendCode}
            </Text>
          )}
        </PressScale>
      </View>
    )
  }

  return (
    <View style={styles.root} testID="email-otp-code-panel">
      <Text variant="caption" tone="secondary" style={styles.sentText}>
        {E.sentTo.replace('{email}', email)}
      </Text>
      <Text variant="caption" tone="secondary" style={styles.label}>
        {E.codeLabel}
      </Text>
      <TextInput
        value={code}
        onChangeText={(text) => {
          setCode(normalizeEmailOtpCode(text))
          if (error) setError(null)
        }}
        placeholder={E.codePlaceholder}
        placeholderTextColor={C.textMuted}
        keyboardType="number-pad"
        maxLength={6}
        autoComplete="one-time-code"
        editable={!busy && !disabled}
        onSubmitEditing={() => {
          void handleVerify()
        }}
        style={[styles.input, styles.codeInput]}
        accessibilityLabel={E.codeLabel}
        testID="email-otp-code-input"
      />

      {error ? (
        <Text variant="caption" style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      <PressScale
        onPress={() => {
          void handleVerify()
        }}
        disabled={busy || disabled}
        accessibilityLabel={E.verify}
        testID="email-otp-verify"
        style={styles.primaryBtn}
      >
        {busy ? (
          <ActivityIndicator color={C.bg} />
        ) : (
          <Text variant="body" style={styles.primaryBtnLabel}>
            {E.verify}
          </Text>
        )}
      </PressScale>

      <View style={styles.actionsRow}>
        <PressScale
          onPress={() => {
            void handleResend()
          }}
          disabled={busy || disabled || cooldown > 0}
          accessibilityLabel={E.resend}
          testID="email-otp-resend"
          style={styles.linkBtn}
        >
          <Text variant="caption" tone="secondary">
            {cooldown > 0 ? E.resendIn.replace('{n}', String(cooldown)) : E.resend}
          </Text>
        </PressScale>

        <PressScale
          onPress={() => {
            setStep('email')
            setCode('')
            setError(null)
          }}
          disabled={busy}
          accessibilityLabel={E.changeEmail}
          testID="email-otp-change"
          style={styles.linkBtn}
        >
          <Text variant="caption" tone="secondary">
            {E.changeEmail}
          </Text>
        </PressScale>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    marginTop: 14,
  },
  sentText: {
    marginBottom: 10,
    textAlign: 'center',
  },
  label: {
    marginBottom: 6,
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: C.bgAlt,
    borderWidth: 1,
    borderColor: C.hairline,
    color: C.textPrimary,
    fontFamily: Theme.fonts.text,
    fontSize: 15,
  },
  codeInput: {
    letterSpacing: 6,
    textAlign: 'center',
    fontFamily: Theme.fonts.textSemiBold,
    fontSize: 18,
  },
  primaryBtn: {
    marginTop: 12,
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryBtnLabel: {
    fontFamily: Theme.fonts.textSemiBold,
    color: C.bg,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  linkBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  error: {
    color: C.danger,
    textAlign: 'center',
    marginTop: 8,
  },
})
