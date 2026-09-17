import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInput as TextInputType,
} from 'react-native'
import { Button } from '../ui/Button'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
} from '../../services/billing/indianPhone'
import {
  isMsg91OtpConfigured,
  msg91RetryOtp,
  msg91SendOtp,
  msg91VerifyOtp,
} from '../../services/auth/msg91OtpWidget'
import { setPhoneOtpSession, getPhoneOtpSession } from '../../services/auth/phoneOtpSession'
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
  /** Fired when the user edits the mobile field (so parents can stay in sync). */
  onPhoneChange?: (phone: string) => void
  /** Parent-driven “change number” (e.g. back to membership details). */
  onChangeNumber?: () => void
  /** Soft notice from parent (e.g. pay gate) — not a hard field error. */
  notice?: string | null
  /** Fired when requireExistingMember and the number is not registered. */
  onNotRegistered?: (phone: string) => void
  /**
   * Sign-in: MSG91 already verified this mobile on the device / session.
   * Parent should complete login via install attestation (no OTP UI).
   */
  onReuseDeviceVerification?: (phone: string) => void
  /**
   * When allowEditPhone is false, auto-send OTP on mount (default true).
   * Pass false so the user can confirm the locked number before SMS fires.
   */
  autoSend?: boolean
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
  onPhoneChange,
  onChangeNumber,
  notice = null,
  onNotRegistered,
  onReuseDeviceVerification,
  autoSend = true,
  title = C.title,
  subtitle = C.subtitle,
}: Props): React.ReactElement {
  const [phone, setPhone] = useState(() => normalizeIndianMobile(initialPhone).slice(0, 10))
  const [otp, setOtp] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [otpFocused, setOtpFocused] = useState(false)
  const otpRef = useRef<TextInputType>(null)
  const autoSentRef = useRef(false)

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

  useEffect(() => {
    if (sent && !busy) {
      const t = setTimeout(() => otpRef.current?.focus(), 180)
      return () => clearTimeout(t)
    }
    return undefined
  }, [sent, busy])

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

      // Fresh widget JWT still in session — skip a second SMS.
      const existing = getPhoneOtpSession()
      if (existing && existing.phone === digits) {
        await Promise.resolve(onVerified({ phone: digits, accessToken: existing.accessToken }))
        return
      }

      await msg91SendOtp(digits)
      setSent(true)
      setOtp('')
      setCooldown(RESEND_SECONDS)
    } catch (e) {
      const msg = toUserFacingError(e, C.sendFailed)
      // MSG91: number already verified in this browser session — don't strand the user on OTP UI.
      if (/already\s*verif/i.test(msg)) {
        const existing = getPhoneOtpSession()
        if (existing && existing.phone === digits) {
          await Promise.resolve(onVerified({ phone: digits, accessToken: existing.accessToken }))
          return
        }
        if (onReuseDeviceVerification) {
          onReuseDeviceVerification(digits)
          return
        }
      }
      setError(msg)
      autoSentRef.current = false
    } finally {
      setBusy(false)
    }
  }, [onNotRegistered, onReuseDeviceVerification, onVerified, phone, requireExistingMember])

  // Locked phone (payment confirm): optionally send code immediately.
  useEffect(() => {
    if (!autoSend || autoSentRef.current || allowEditPhone || sent || busy) {
      return
    }
    const digits = normalizeIndianMobile(phone)
    if (!isValidIndianMobile(digits)) {
      return
    }
    autoSentRef.current = true
    void sendOtp()
  }, [autoSend, allowEditPhone, phone, sent, busy, sendOtp])

  const resend = useCallback(async () => {
    if (cooldown > 0 || busy) {
      return
    }
    setError(null)
    setBusy(true)
    try {
      await msg91RetryOtp(null)
      setCooldown(RESEND_SECONDS)
      setOtp('')
    } catch {
      try {
        await msg91SendOtp(normalizeIndianMobile(phone))
        setCooldown(RESEND_SECONDS)
        setOtp('')
      } catch (e) {
        const msg = toUserFacingError(e, C.sendFailed)
        if (/already\s*verif/i.test(msg) && onReuseDeviceVerification) {
          onReuseDeviceVerification(normalizeIndianMobile(phone))
          return
        }
        setError(msg)
      }
    } finally {
      setBusy(false)
    }
  }, [busy, cooldown, onReuseDeviceVerification, phone])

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
      const msg = toUserFacingError(e, C.verifyFailed)
      if (/already\s*verif/i.test(msg)) {
        const existing = getPhoneOtpSession()
        if (existing && existing.phone === digits) {
          await Promise.resolve(onVerified({ phone: digits, accessToken: existing.accessToken }))
          return
        }
        if (onReuseDeviceVerification) {
          onReuseDeviceVerification(digits)
          return
        }
      }
      setError(msg)
      setOtp('')
      otpRef.current?.focus()
    } finally {
      setBusy(false)
    }
  }, [onReuseDeviceVerification, onVerified, otp, phone])

  const verifyRef = useRef(verify)
  verifyRef.current = verify

  useEffect(() => {
    if (otp.length !== OTP_LEN || busy || !sent) {
      return
    }
    const t = setTimeout(() => {
      void verifyRef.current()
    }, 120)
    return () => clearTimeout(t)
  }, [otp, busy, sent])

  const phoneValid = isValidIndianMobile(normalizeIndianMobile(phone))
  const showChange = Boolean(onChangeNumber) || allowEditPhone
  const noticeIsSoft =
    Boolean(notice) &&
    /confirm this mobile|one-time code to continue|verify your mobile/i.test(String(notice))
  const softNotice = noticeIsSoft && !error ? notice : null
  const hardError = error || (!noticeIsSoft ? notice : null)

  const renderPhoneLocked = () => (
    <View style={styles.phoneCard}>
      <Text style={styles.phoneEyebrow}>{sent ? C.sentToLabel : C.mobileLabel}</Text>
      <View style={styles.phoneValueRow}>
        <Text style={styles.phoneValue} numberOfLines={1}>
          {formatIndianMobile(phone)}
        </Text>
        {showChange && !busy ? (
          <Pressable
            onPress={() => {
              if (onChangeNumber) {
                onChangeNumber()
                return
              }
              setSent(false)
              setOtp('')
              setError(null)
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={C.changeNumber}
          >
            <Text style={styles.changeLink}>{C.changeNumber}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  )

  const renderPhoneEditable = () => (
    <View style={styles.fieldBlock}>
      <Text style={styles.label}>{C.mobileLabel}</Text>
      <View style={styles.phoneRow}>
        <Text style={styles.prefix}>+91</Text>
        <TextInput
          style={[styles.input, styles.phoneInput]}
          value={phone}
          onChangeText={(t) => {
            const next = t.replace(/\D/g, '').slice(0, 10)
            setPhone(next)
            onPhoneChange?.(next)
            setError(null)
            setSent(false)
            setOtp('')
          }}
          placeholder={C.mobilePlaceholder}
          placeholderTextColor={PraaniTheme.muted}
          keyboardType="number-pad"
          maxLength={10}
          editable={!busy}
        />
      </View>
    </View>
  )

  return (
    <View style={[styles.root, busy && styles.rootBusy]} pointerEvents={busy ? 'box-none' : 'auto'}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}

      {softNotice ? (
        <View style={styles.notice} accessibilityLiveRegion="polite">
          <Text style={styles.noticeText}>{softNotice}</Text>
        </View>
      ) : null}

      {!allowEditPhone || sent ? renderPhoneLocked() : renderPhoneEditable()}

      {sent ? (
        <View style={styles.fieldBlock}>
          <Text style={styles.label}>{C.otpLabel}</Text>
          <Text style={styles.otpHint}>{C.otpEnterHint}</Text>
          <Pressable
            style={styles.otpRow}
            onPress={() => otpRef.current?.focus()}
            accessibilityRole="none"
          >
            {Array.from({ length: OTP_LEN }).map((_, i) => {
              const filled = Boolean(otp[i])
              const active = otpFocused && i === Math.min(otp.length, OTP_LEN - 1)
              return (
                <View
                  key={`otp-${i}`}
                  style={[
                    styles.otpCell,
                    filled && styles.otpCellFilled,
                    active && styles.otpCellActive,
                  ]}
                >
                  <Text style={styles.otpDigit}>{otp[i] ?? ''}</Text>
                </View>
              )
            })}
          </Pressable>
          <TextInput
            ref={otpRef}
            style={styles.otpHidden}
            value={otp}
            onChangeText={(t) => {
              setOtp(t.replace(/\D/g, '').slice(0, OTP_LEN))
              setError(null)
            }}
            onFocus={() => setOtpFocused(true)}
            onBlur={() => setOtpFocused(false)}
            keyboardType="number-pad"
            maxLength={OTP_LEN}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            editable={!busy}
            caretHidden
            importantForAutofill="yes"
          />
          {hardError ? <Text style={styles.errorText}>{hardError}</Text> : null}
        </View>
      ) : hardError ? (
        <Text style={styles.errorText}>{hardError}</Text>
      ) : null}

      <View style={styles.actions}>
        {!sent ? (
          <Button
            label={busy ? C.sending : C.send}
            onPress={() => void sendOtp()}
            disabled={busy || !phoneValid}
            loading={busy}
            fullWidth
          />
        ) : (
          <>
            <Button
              label={busy ? C.verifying : C.verify}
              onPress={() => void verify()}
              disabled={busy || otp.length !== OTP_LEN}
              loading={busy}
              fullWidth
            />
            {busy ? (
              <View style={styles.busyCard} accessibilityLiveRegion="polite">
                <Text style={styles.busyHint}>{C.verifyingHint}</Text>
              </View>
            ) : (
              <Pressable
                onPress={() => void resend()}
                disabled={cooldown > 0}
                style={styles.linkBtn}
                accessibilityRole="button"
                accessibilityLabel={C.resend}
              >
                <Text style={[styles.linkText, cooldown > 0 && styles.linkMuted]}>
                  {cooldown > 0 ? C.resendIn.replace('{n}', String(cooldown)) : C.resend}
                </Text>
              </Pressable>
            )}
          </>
        )}

        {!busy && allowSkip && onSkip ? (
          <Pressable
            onPress={onSkip}
            style={styles.linkBtn}
            accessibilityRole="button"
            accessibilityLabel={C.skip}
          >
            <Text style={styles.skipText}>{C.skip}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 16, alignItems: 'stretch' },
  rootBusy: { opacity: 0.92 },
  title: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 28,
    lineHeight: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  sub: {
    fontFamily: HomeFonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    marginTop: -8,
    marginBottom: 2,
    textAlign: 'center',
  },
  notice: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: HomeStudioTheme.accentLine,
  },
  noticeText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.primary,
    textAlign: 'center',
  },
  fieldBlock: { gap: 8, width: '100%' },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: PraaniTheme.muted,
    textAlign: 'center',
  },
  phoneCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
    gap: 6,
    ...PraaniTheme.shadowCard,
  },
  phoneEyebrow: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: PraaniTheme.muted,
  },
  phoneValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  phoneValue: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 18,
    color: PraaniTheme.ink,
    letterSpacing: 0.2,
  },
  changeLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  prefix: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
    paddingHorizontal: 14,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
    overflow: 'hidden',
  },
  input: {
    fontFamily: HomeFonts.regular,
    fontSize: 17,
    color: PraaniTheme.ink,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  phoneInput: { flex: 1, letterSpacing: 0.4 },
  otpHint: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    marginTop: -2,
    textAlign: 'center',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 12,
    marginTop: 8,
    width: '100%',
    maxWidth: 280,
  },
  otpCell: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 58,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpCellFilled: {
    borderColor: HomeStudioTheme.accentLine,
  },
  otpCellActive: {
    borderColor: PraaniTheme.primary,
    ...PraaniTheme.shadowCard,
  },
  otpDigit: {
    fontFamily: NumericFonts.semiBold,
    fontSize: 26,
    color: PraaniTheme.ink,
    lineHeight: 32,
  },
  otpHidden: {
    position: 'absolute',
    opacity: 0,
    height: 1,
    width: 1,
  },
  actions: { gap: 6, marginTop: 8, width: '100%' },
  linkBtn: { alignItems: 'center', paddingVertical: 10 },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  linkMuted: { color: PraaniTheme.muted, fontFamily: HomeFonts.medium },
  skipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  busyHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  busyCard: {
    marginTop: 4,
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: HomeStudioTheme.accentLine,
  },
  errorText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: PraaniTheme.danger,
    marginTop: 4,
    textAlign: 'center',
  },
})
