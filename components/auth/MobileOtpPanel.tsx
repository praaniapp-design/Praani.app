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
import { Icon } from '../ui/Icon'
import { PraaniLogo } from '../brand/PraaniLogo'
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
import { phoneOtpEnabled } from '../../services/auth/phoneOtpFlags'
import { getSupabase } from '../../services/billing/supabase'
import { toUserFacingError } from '../../utils/userFacingError'

const C = ProductCopy.otp
const OTP_LEN = 4
const RESEND_SECONDS = 30

type Props = {
  /** Prefill 10-digit mobile; editable when allowEditPhone. */
  initialPhone?: string
  /** Prefill full name; editable when allowEditName. */
  initialName?: string
  allowEditPhone?: boolean
  allowEditName?: boolean
  requireName?: boolean
  /** Show Skip — onboarding only. Subscription must omit. */
  allowSkip?: boolean
  /**
   * Sign-in: look up the number before sending OTP.
   * If missing, call onNotRegistered instead of sending.
   */
  requireExistingMember?: boolean
  onVerified: (payload: { phone: string; accessToken: string; name?: string }) => void
  onSkip?: () => void
  /** Fired when the user edits the mobile field (so parents can stay in sync). */
  onPhoneChange?: (phone: string) => void
  /** Fired when the user edits the name field. */
  onNameChange?: (name: string) => void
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
  /** Brand header: logo, title, and progress — for the first details step. */
  showBrand?: boolean
}

export function MobileOtpPanel(
  props: React.ComponentProps<typeof MobileOtpPanelInner>
): React.ReactElement | null {
  // Phone OTP is off: no screen may ask for a mobile number to sign in.
  if (!phoneOtpEnabled) {
    return null
  }
  return <MobileOtpPanelInner {...props} />
}

function MobileOtpPanelInner({
  initialPhone = '',
  initialName = '',
  allowEditPhone = true,
  allowEditName = true,
  requireName = false,
  allowSkip = false,
  requireExistingMember = false,
  onVerified,
  onSkip,
  onPhoneChange,
  onNameChange,
  onChangeNumber,
  notice = null,
  onNotRegistered,
  onReuseDeviceVerification,
  autoSend = true,
  title = C.title,
  subtitle = C.subtitle,
  showBrand = false,
}: Props): React.ReactElement {
  const [phone, setPhone] = useState(() => normalizeIndianMobile(initialPhone).slice(0, 10))
  const [name, setName] = useState(() => initialName.trim())
  const [otp, setOtp] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [otpFocused, setOtpFocused] = useState(false)
  const otpRef = useRef<TextInputType>(null)
  const autoSentRef = useRef(false)

  useEffect(() => {
    const nextPhone = normalizeIndianMobile(initialPhone).slice(0, 10)
    if (nextPhone && nextPhone !== phone) {
      setPhone(nextPhone)
    }
    if (initialName && !name) {
      setName(initialName.trim())
    }
    // Only sync when parent prefill changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPhone, initialName])

  useEffect(() => {
    if (cooldown <= 0) {
      return
    }
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  useEffect(() => {
    if (!sent) {
      return undefined
    }
    const t = setTimeout(() => otpRef.current?.focus(), 180)
    return () => clearTimeout(t)
  }, [sent])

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
    const trimmedName = name.trim()
    if (allowEditName && requireName && !trimmedName) {
      setError('Please enter your full name')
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
        await Promise.resolve(
          onVerified({
            phone: digits,
            accessToken: existing.accessToken,
            name: trimmedName || undefined,
          })
        )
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
          await Promise.resolve(
            onVerified({
              phone: digits,
              accessToken: existing.accessToken,
              name: trimmedName || undefined,
            })
          )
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
  }, [
    allowEditName,
    name,
    onNotRegistered,
    onReuseDeviceVerification,
    onVerified,
    phone,
    requireExistingMember,
    requireName,
  ])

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

  const verifyInFlight = useRef(false)
  const verify = useCallback(async () => {
    if (verifyInFlight.current) {
      return
    }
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
    verifyInFlight.current = true
    setBusy(true)
    try {
      const { accessToken } = await msg91VerifyOtp(otpDigits)
      if (!accessToken || accessToken.split('.').length !== 3) {
        throw new Error(C.verifyFailed)
      }
      const trimmedName = name.trim()
      setPhoneOtpSession(digits, accessToken)
      await Promise.resolve(
        onVerified({ phone: digits, accessToken, name: trimmedName || undefined })
      )
    } catch (e) {
      const msg = toUserFacingError(e, C.verifyFailed)
      if (/already\s*verif/i.test(msg)) {
        const existing = getPhoneOtpSession()
        if (existing && existing.phone === digits) {
          await Promise.resolve(
            onVerified({
              phone: digits,
              accessToken: existing.accessToken,
              name: name.trim() || undefined,
            })
          )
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
      verifyInFlight.current = false
      setBusy(false)
    }
  }, [name, onReuseDeviceVerification, onVerified, otp, phone])

  const phoneValid = isValidIndianMobile(normalizeIndianMobile(phone))
  const showChange = Boolean(onChangeNumber) || allowEditPhone
  const noticeIsSoft =
    Boolean(notice) && /confirm|one-time code|verify|mobile once/i.test(String(notice))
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
    <View style={styles.fieldsContainer}>
      {allowEditName ? (
        <View style={styles.fieldBlock}>
          <Text style={styles.label}>FULL NAME</Text>
          <TextInput
            style={[styles.input, styles.nameInput]}
            value={name}
            onChangeText={(t) => {
              setName(t)
              onNameChange?.(t)
              setError(null)
            }}
            placeholder="Enter your full name"
            placeholderTextColor={PraaniTheme.muted}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            editable={!busy}
          />
        </View>
      ) : null}

      <View style={styles.fieldBlock}>
        <Text style={styles.label}>{C.mobileLabel}</Text>
        <View style={styles.phoneRow}>
          <View style={styles.prefixPill}>
            <Text style={styles.prefix}>+91</Text>
          </View>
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
    </View>
  )

  return (
    <View style={styles.root} pointerEvents={busy ? 'box-none' : 'auto'}>
      {showBrand && !sent ? (
        <View style={styles.hero}>
          <View style={styles.brandRow}>
            <PraaniLogo size={40} />
            <View>
              <Text style={styles.brandName}>Praani</Text>
              <Text style={styles.brandTag}>{ProductCopy.brand.companion}</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>{C.startTitle}</Text>
          <Text style={styles.heroSub}>{C.startSub}</Text>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
          <View style={styles.leafMark} pointerEvents="none">
            <PraaniLogo size={108} style={styles.leafLogo} />
          </View>
        </View>
      ) : null}
      {title && !(showBrand && !sent) ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle && !(showBrand && !sent) ? <Text style={styles.sub}>{subtitle}</Text> : null}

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
          {hardError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{hardError}</Text>
            </View>
          ) : null}
        </View>
      ) : hardError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{hardError}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {!sent ? (
          <>
            <Button
              label={busy ? C.sending : C.send}
              onPress={() => void sendOtp()}
              disabled={busy || !phoneValid}
              loading={busy}
              fullWidth
              style={styles.sendBtn}
            />
            <View style={styles.reassure}>
              <Icon name="lock-closed" size={13} color={PraaniTheme.muted} />
              <Text style={styles.reassureText}>{C.startNote}</Text>
            </View>
          </>
        ) : (
          <>
            <Button
              label={busy ? C.verifying : C.verify}
              onPress={() => void verify()}
              disabled={busy || otp.length !== OTP_LEN}
              loading={busy}
              fullWidth
            />
            {busy && C.verifyingHint ? (
              <View style={styles.busyCard} accessibilityLiveRegion="polite">
                <Text style={styles.busyHint}>{C.verifyingHint}</Text>
              </View>
            ) : busy ? null : (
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

        {allowSkip && onSkip ? (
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
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.primary,
    textAlign: 'center',
  },
  fieldsContainer: { gap: 14, width: '100%' },
  fieldBlock: { gap: 8, width: '100%' },
  nameInput: { letterSpacing: 0.2 },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: PraaniTheme.sub,
    textAlign: 'left',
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
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prefixPill: {
    backgroundColor: '#EAF1EB',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 15,
  },
  prefix: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.primary,
  },
  input: {
    fontFamily: HomeFonts.regular,
    fontSize: 17,
    color: PraaniTheme.ink,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EAF1EB',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  phoneInput: { flex: 1, letterSpacing: 0.4 },
  otpHint: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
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
  sendBtn: { opacity: 1 },
  reassure: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  reassureText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  hero: { width: '100%', marginBottom: 8, position: 'relative' },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  brandName: {
    fontFamily: DisplayFonts.regular,
    fontSize: 22,
    color: PraaniTheme.primary,
  },
  brandTag: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  heroTitle: {
    marginTop: 22,
    fontFamily: DisplayFonts.regular,
    fontSize: 32,
    lineHeight: 38,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
  },
  heroSub: {
    marginTop: 6,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.sub,
  },
  progressTrack: {
    marginTop: 14,
    height: 4,
    width: 72,
    borderRadius: 4,
    backgroundColor: '#EAF1EB',
    overflow: 'hidden',
  },
  progressFill: {
    width: '55%',
    height: '100%',
    backgroundColor: PraaniTheme.primary,
  },
  leafMark: {
    position: 'absolute',
    right: -8,
    top: 28,
  },
  leafLogo: { opacity: 0.14 },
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
    fontSize: 14,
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
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.danger,
    marginTop: 4,
    textAlign: 'center',
  },
  errorBanner: {
    marginTop: 6,
    backgroundColor: PraaniTheme.dangerSoft,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  errorBannerText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.danger,
    textAlign: 'center',
  },
})
