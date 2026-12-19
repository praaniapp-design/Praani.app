/**
 * Sign-in page. Same canvas as Home: painted backdrop, Evergreen Night atmosphere,
 * Fraunces title, design-system card. Google is a dark pill. Mobile OTP stays secondary.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Animated, Platform, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Theme from '../../constants/theme'
import { ProductCopy } from '../../constants/ProductCopy'
import { HomeBackdrop } from '../home/v3/HomeBackdrop'
import { PraaniLogo } from '../brand/PraaniLogo'
import { Card, PressScale, Text, useEntrance } from '../ds'
import { easeOut, prefersReducedMotion } from '../ds/motion'
import { GoogleMark } from './GoogleMark'
import { startGoogleSignIn } from '../../services/auth/googleSignIn'
import { isGoogleAuthUser, oauthCallbackPending } from '../../services/auth/googleIdentity'
import { linkGoogleMember } from '../../services/billing/memberAuth'
import { getSupabase } from '../../services/billing/supabase'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { setGoogleMember } from '../../redux/billingSlice'
import { toUserFacingError } from '../../utils/userFacingError'
import { phoneOtpEnabled } from '../../services/auth/phoneOtpFlags'

const C = Theme.color
const G = ProductCopy.google

type Props = {
  returnPath: string
  onBack?: () => void
  /** Phone OTP panel, revealed by “Use mobile number”. */
  mobile?: React.ReactNode
  error?: string | null
  /** Called once the Google session is linked to a member row. */
  onGoogleSignedIn?: () => void
  /** Skip the live session check (local screenshots). */
  preview?: boolean
}

function Rise({ index, children }: { index: number; children: React.ReactNode }) {
  const style = useEntrance(index)
  return <Animated.View style={style}>{children}</Animated.View>
}

export function SignInScreen({
  returnPath,
  onBack,
  mobile: mobileProp,
  error,
  onGoogleSignedIn,
  preview = false,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  // Phone OTP is off: the mobile panel is never offered.
  const mobile = phoneOtpEnabled ? mobileProp : undefined
  const insets = useSafeAreaInsets()
  const now = useMemo(() => new Date(), [])
  const [mobileOpen, setMobileOpen] = useState(false)
  const [busy, setBusy] = useState(() => oauthCallbackPending())
  const [localError, setLocalError] = useState<string | null>(null)
  const reveal = useRef(new Animated.Value(0)).current
  const linked = useRef(false)

  useEffect(() => {
    Animated.timing(reveal, {
      toValue: mobileOpen ? 1 : 0,
      duration: prefersReducedMotion() ? 0 : Theme.motion.screenMs,
      easing: easeOut,
      useNativeDriver: true,
    }).start()
  }, [mobileOpen, reveal])

  useEffect(() => {
    if (preview) return undefined
    const supabase = getSupabase()
    if (!supabase) return undefined
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (linked.current || !session?.user || !isGoogleAuthUser(session.user)) return
      linked.current = true
      void (async () => {
        try {
          const profile = await linkGoogleMember(supabase)
          dispatch(
            setGoogleMember({
              email: profile.authEmail,
              name: profile.fullName,
              needsMobile: profile.needsMobile,
            })
          )
          onGoogleSignedIn?.()
        } catch (e) {
          linked.current = false
          setLocalError(toUserFacingError(e, G.unavailable))
        }
      })()
    })
    return () => data.subscription.unsubscribe()
  }, [dispatch, onGoogleSignedIn, preview])

  const onGoogle = () => {
    if (busy || preview) return
    setLocalError(null)
    setBusy(true)
    void startGoogleSignIn(returnPath).catch((e) => {
      setBusy(false)
      setLocalError(toUserFacingError(e, G.unavailable))
    })
  }

  const message = localError || error

  return (
    <View style={styles.root} testID="google-sign-in">
      <HomeBackdrop now={now} />
      <View
        style={[styles.page, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 28 }]}
      >
        {onBack ? (
          <PressScale
            onPress={onBack}
            accessibilityLabel={ProductCopy.onboarding.signInBack}
            style={styles.back}
          >
            <Text variant="caption" tone="secondary">
              {ProductCopy.onboarding.signInBack}
            </Text>
          </PressScale>
        ) : (
          <View style={styles.back} />
        )}

        <View style={styles.center}>
          <Rise index={0}>
            <View style={styles.intro}>
              <PraaniLogo size={40} />
              <Text variant="display" style={styles.title}>
                {G.title}
              </Text>
              <Text variant="heading" tone="secondary" style={styles.subtitle}>
                {G.subtitle}
              </Text>
            </View>
          </Rise>

          <Rise index={1}>
            <Card style={styles.card}>
              <PressScale
                onPress={onGoogle}
                disabled={busy}
                accessibilityLabel={G.continue}
                testID="continue-with-google"
                style={[styles.google, Platform.OS === 'web' ? (styles.googleWeb as object) : null]}
              >
                {busy ? (
                  <ActivityIndicator color={C.accent} />
                ) : (
                  <View style={styles.googleRow}>
                    <GoogleMark />
                    <Text variant="body" style={styles.googleLabel}>
                      {G.continue}
                    </Text>
                  </View>
                )}
              </PressScale>

              {message ? (
                <Text variant="caption" style={styles.error} accessibilityRole="alert">
                  {message}
                </Text>
              ) : null}

              {mobile && !mobileOpen ? (
                <>
                  <View style={styles.rule} />
                  <PressScale
                    onPress={() => setMobileOpen(true)}
                    accessibilityLabel={G.useMobile}
                    testID="use-mobile-number"
                    style={styles.quiet}
                  >
                    <Text variant="body" tone="secondary" style={styles.quietLabel}>
                      {G.useMobile}
                    </Text>
                  </PressScale>
                </>
              ) : null}

              <Text variant="caption" tone="secondary" style={styles.privacy}>
                {G.privacy}
              </Text>

              {mobile && mobileOpen ? (
                <Animated.View
                  style={{
                    opacity: reveal,
                    transform: [
                      {
                        translateY: reveal.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <View style={styles.mobile}>{mobile}</View>
                </Animated.View>
              ) : null}
            </Card>
          </Rise>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  page: {
    flex: 1,
    paddingHorizontal: 24,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  back: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  center: { flex: 1, justifyContent: 'center' },
  intro: { marginBottom: 22 },
  title: { marginTop: 18 },
  subtitle: { marginTop: 10, fontFamily: Theme.fonts.displayItalic },
  card: {
    borderRadius: 28,
    borderColor: 'rgba(143,209,168,0.2)',
    paddingVertical: 22,
    paddingHorizontal: 22,
  },
  rule: {
    height: 1,
    backgroundColor: C.hairline,
    marginTop: 18,
    marginHorizontal: 4,
  },
  google: {
    minHeight: 56,
    paddingVertical: 14,
    borderRadius: 999,
    paddingHorizontal: 22,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleWeb: {
    backgroundImage: `linear-gradient(180deg, ${C.elevated} 0%, ${C.bgAlt} 140%)`,
    boxShadow:
      '0 0 0 1px rgba(143,209,168,0.12), 0 0 28px rgba(143,209,168,0.16), 0 12px 32px rgba(5,10,8,0.45), inset 0 1px 0 rgba(238,243,238,0.1)',
  } as object,
  googleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  googleLabel: { fontFamily: Theme.fonts.textSemiBold, color: C.textPrimary },
  quiet: { alignSelf: 'center', marginTop: 14, minHeight: 44, justifyContent: 'center' },
  quietLabel: { fontFamily: Theme.fonts.text },
  privacy: { textAlign: 'center', marginTop: 4, paddingHorizontal: 12 },
  error: { color: C.danger, textAlign: 'center', marginTop: 12 },
  mobile: { marginTop: 8 },
})
