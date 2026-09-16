import React, { useCallback, useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Button } from '../ui/Button'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import {
  isMsg91OtpConfigured,
  msg91RetryOtp,
  msg91SendOtp,
  msg91VerifyOtp,
} from '../../services/auth/msg91OtpWidget'
import { setPhoneOtpSession } from '../../services/auth/phoneOtpSession'
import { checkMemberPhone } from '../../services/billing/memberAuth'
import { getSupabase } from '../../services/billing/supabase'
import { toUserFacingError } from '../../utils/userFacingError'

const C = ProductCopy.otp
const OTP_LEN = 4
const RESEND_SECONDS = 30

type Props = {
  /** Prefill 10-digit mobile; editable when allowEditPhone. */
  initialPhone?: string
  allowEditPhone?: boolean
  /** Show Skip — onboarding only. Subscription must omit. */
  allowSkip?: boolean
  /**
   * Sign-in: look up the number before sending OTP.
   * If missing, call onNotRegistered instead of sending.
   */
  requireExistingMember?: boolean
  onVerified: (payload: { phone: string; accessToken: string }) => void
  onSkip?: () => void
  /** Fired when requireExistingMember and the number is not registered. */
  onNotRegistered?: (phone: string) => void
  title?: string
  subtitle?: string
}

export function MobileOtpPanel({
  initialPhone = '',
  allowEditPhone = true,
  allowSkip = false,
  requireExistingMember = false,
  onVerified,
  onSkip,
  onNotRegistered,
  title = C.title,
  subtitle = C.subtitle,
}: Props): React.ReactElement {
  const [phone, setPhone] = useState(() => normalizeIndianMobile(initialPhone).slice(0, 10))
  const [otp, setOtp] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    const next = normalizeIndianMobile(initialPhone).slice(0, 10)
    if (next && next !== phone) {
      setPhone(next)
    }
    // Only sync when parent prefill changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPhone])

  useEffect(() => {
    if (cooldown <= 0) {
      return
    }
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const sendOtp = useCallback(async () => {
    setError(null)
    if (Platform.OS !== 'web') {
      setError(C.webOnly)
      return
    }
    if (!isMsg91OtpConfigured()) {
      setError(C.notConfigured)
      return
    }
    const digits = normalizeIndianMobile(phone)
    if (!isValidIndianMobile(digits)) {
      setError(C.invalidMobile)
      return
    }

    setBusy(true)
    try {
      if (requireExistingMember) {
        const supabase = getSupabase()
        if (!supabase) {
          setError(ProductCopy.membership.errors.unavailable)
          return
        }
        const check = await checkMemberPhone(supabase, digits)
        if (!check.exists) {
          onNotRegistered?.(digits)
          setError(C.notRegistered)
          return
        }
      }
      await msg91SendOtp(digits)
      setSent(true)
      setOtp('')
      setCooldown(RESEND_SECONDS)
    } catch (e) {
      setError(toUserFacingError(e, C.sendFailed))
    } finally {
      setBusy(false)
    }
  }, [onNotRegistered, phone, requireExistingMember])

  const resend = useCallback(async () => {
    if (cooldown > 0 || busy) {
      return
    }
    setError(null)
    setBusy(true)
    try {
      // Default widget config uses null channel; custom SMS is '11'.
      await msg91RetryOtp(null)
      setCooldown(RESEND_SECONDS)
    } catch {
      try {
        await msg91SendOtp(normalizeIndianMobile(phone))
        setCooldown(RESEND_SECONDS)
      } catch (e) {
        setError(toUserFacingError(e, C.sendFailed))
      }
    } finally {
      setBusy(false)
    }
  }, [busy, cooldown, phone])

  const verify = useCallback(async () => {
    setError(null)
    const digits = normalizeIndianMobile(phone)
    const otpDigits = otp.replace(/\D/g, '')
    if (!isValidIndianMobile(digits)) {
      setError(C.invalidMobile)
      return
    }
    if (otpDigits.length !== OTP_LEN) {
      setError(C.invalidOtp)
      return
    }
    setBusy(true)
    try {
      const { accessToken } = await msg91VerifyOtp(otpDigits)
      if (!accessToken || accessToken.split('.').length !== 3) {
        throw new Error(C.verifyFailed)
      }
      setPhoneOtpSession(digits, accessToken)
      await Promise.resolve(onVerified({ phone: digits, accessToken }))
    } catch (e) {
      setError(toUserFacingError(e, C.verifyFailed))
    } finally {
      setBusy(false)
    }
  }, [onVerified, otp, phone])

  return (
    <View style={styles.root}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}

      <Text style={styles.label}>{C.mobileLabel}</Text>
      <View style={styles.phoneRow}>
        <Text style={styles.prefix}>+91</Text>
        <TextInput
          style={[styles.input, styles.phoneInput, !allowEditPhone && styles.inputLocked]}
          value={phone}
          onChangeText={(t) => {
            setPhone(t.replace(/\D/g, '').slice(0, 10))
            setError(null)
            setSent(false)
            setOtp('')
          }}
          placeholder={C.mobilePlaceholder}
          placeholderTextColor={PraaniTheme.muted}
          keyboardType="number-pad"
          maxLength={10}
          editable={allowEditPhone && !busy}
        />
      </View>

      {sent ? (
        <>
          <Text style={styles.label}>{C.otpLabel}</Text>
          <TextInput
            style={styles.input}
            value={otp}
            onChangeText={(t) => {
              setOtp(t.replace(/\D/g, '').slice(0, OTP_LEN))
              setError(null)
            }}
            placeholder={C.otpPlaceholder}
            placeholderTextColor={PraaniTheme.muted}
            keyboardType="number-pad"
            maxLength={OTP_LEN}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            editable={!busy}
          />
          {C.otpHint ? <Text style={styles.hint}>{C.otpHint}</Text> : null}
        </>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        {!sent ? (
          <Button
            label={busy ? C.sending : C.send}
            onPress={() => void sendOtp()}
            disabled={busy}
            fullWidth
          />
        ) : (
          <>
            <Button
              label={busy ? C.verifying : C.verify}
              onPress={() => void verify()}
              disabled={busy || otp.length !== OTP_LEN}
              fullWidth
            />
            <Pressable
              onPress={() => void resend()}
              disabled={busy || cooldown > 0}
              style={styles.linkBtn}
              accessibilityRole="button"
              accessibilityLabel={C.resend}
            >
              <Text style={[styles.linkText, (busy || cooldown > 0) && styles.linkMuted]}>
                {cooldown > 0 ? C.resendIn.replace('{n}', String(cooldown)) : C.resend}
              </Text>
            </Pressable>
          </>
        )}

        {allowSkip && onSkip ? (
          <Pressable
            onPress={onSkip}
            disabled={busy}
            style={styles.linkBtn}
            accessibilityRole="button"
            accessibilityLabel={C.skip}
          >
            <Text style={styles.linkText}>{C.skip}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 10 },
  title: {
    fontFamily: DisplayFonts.semibold,
    fontSize: 26,
    lineHeight: 32,
    color: PraaniTheme.ink,
  },
  sub: {
    fontFamily: HomeFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    marginBottom: 6,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginTop: 4,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  prefix: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.ink,
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 12,
    overflow: 'hidden',
  },
  input: {
    fontFamily: HomeFonts.regular,
    fontSize: 17,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    letterSpacing: 2,
  },
  phoneInput: { flex: 1, letterSpacing: 0 },
  inputLocked: { opacity: 0.85 },
  hint: {
    fontFamily: HomeFonts.regular,
    fontSize: 12,
    color: PraaniTheme.muted,
  },
  error: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    color: '#B42318',
  },
  actions: { gap: 10, marginTop: 8 },
  linkBtn: { alignItems: 'center', paddingVertical: 8 },
  linkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  linkMuted: { color: PraaniTheme.muted },
})
