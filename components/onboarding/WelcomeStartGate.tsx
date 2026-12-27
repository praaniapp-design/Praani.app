/**
 * Premium welcome — one screen (intro merged into the gate, 15 Oct 2026):
 * Start gate (Start CTA + calm optional fields + Skip / Sign in)
 */
import React, { useEffect, useRef, useState } from 'react'
import {
  Image,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { PraaniLogo } from '../brand/PraaniLogo'
import { Brand } from '../../moment/components/Brand'
import { PrimaryButton } from '../../moment/components/PrimaryButton'
import { WebDiv } from '../../moment/components/WebDiv'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { COVER } from '../../content/covers'
import { Button } from '../ds'
import { DAY_PALETTE } from '../../moment/theme/resetPalette'
import { WelcomeLanding } from './WelcomeLanding'

const OB = ProductCopy.onboarding
const palette = DAY_PALETTE

type Phase = 'intro' | 'gate'

type Props = {
  name: string
  mobile: string
  mobileError: string | null
  verifiedHint?: boolean
  primaryLabel: string
  pendingNote?: string | null
  onChangeName: (v: string) => void
  onChangeMobile: (v: string) => void
  onStart: () => void
  onSkip: () => void
  onSignIn: () => void
  /** Off while phone OTP is switched off: no mobile field on the welcome gate. */
  showMobile?: boolean
  /** First 60 seconds: play a reset before any sign-up. */
  onTryNow?: () => void
  /** Explicit, unticked-by-default opt-in to follow-up messages (shown once a mobile is typed). */
  consent?: boolean
  consentText?: string
  onChangeConsent?: (v: boolean) => void
}

export function WelcomeStartGate({
  name,
  mobile,
  mobileError,
  verifiedHint,
  primaryLabel,
  pendingNote,
  onChangeName,
  onChangeMobile,
  onStart,
  onSkip,
  onSignIn,
  showMobile = true,
  onTryNow,
  consent = false,
  consentText,
  onChangeConsent,
}: Props): React.ReactElement {
  const reduced = usePrefersReducedMotion()
  // One screen: brand + promise + optional name/mobile + Start (the separate intro beat was an extra tap).
  const [phase, setPhase] = useState<Phase>('gate')
  const heroOp = useRef(new Animated.Value(reduced ? 1 : 0)).current
  const heroY = useRef(new Animated.Value(reduced ? 0 : 16)).current
  const gateOp = useRef(new Animated.Value(0)).current
  const gateY = useRef(new Animated.Value(18)).current

  useEffect(() => {
    if (reduced) {
      heroOp.setValue(1)
      heroY.setValue(0)
      gateOp.setValue(1)
      gateY.setValue(0)
      return
    }
    Animated.parallel([
      Animated.timing(heroOp, {
        toValue: 1,
        duration: 780,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: true,
      }),
      Animated.timing(heroY, {
        toValue: 0,
        duration: 780,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: true,
      }),
    ]).start()
    openGate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, heroOp, heroY])

  const openGate = () => {
    setPhase('gate')
    if (reduced) {
      gateOp.setValue(1)
      gateY.setValue(0)
      return
    }
    gateOp.setValue(0)
    gateY.setValue(18)
    Animated.parallel([
      Animated.timing(gateOp, {
        toValue: 1,
        duration: 620,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: true,
      }),
      Animated.timing(gateY, {
        toValue: 0,
        duration: 620,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: true,
      }),
    ]).start()
  }

  const heroBlock = (
    <Animated.View
      style={[
        styles.hero,
        phase === 'gate' ? styles.heroCompact : styles.heroIntro,
        { opacity: heroOp, transform: [{ translateY: heroY }] },
      ]}
    >
      <Brand palette={palette} size={phase === 'intro' ? 23 : 20} style={styles.brand} />
      <View style={phase === 'intro' ? styles.logoAura : styles.logoAuraCompact}>
        <View style={styles.logoAuraGlow} />
        <PraaniLogo size={phase === 'intro' ? 76 : 56} />
      </View>
      <Text
        style={[styles.title, phase === 'gate' && styles.titleCompact]}
        accessibilityRole="header"
      >
        One-minute resets{'\n'}for your <Text style={styles.titleItalic}>workday.</Text>
      </Text>
      <Text style={[styles.sub, phase === 'gate' && styles.subCompact]}>
        Calm, focus, and switching off — right at your desk.
      </Text>
    </Animated.View>
  )

  if (phase === 'intro') {
    return (
      <View style={[styles.wrap, styles.wrapIntro]} testID="welcome-start-gate">
        <View style={styles.introStage}>{heroBlock}</View>
        <Animated.View
          style={[styles.introCta, { opacity: heroOp, transform: [{ translateY: heroY }] }]}
        >
          <PrimaryButton
            label="Continue"
            onPress={openGate}
            palette={palette}
            accessibilityLabel="Continue"
          />
          <Pressable
            onPress={onSkip}
            style={styles.secondaryHit}
            accessibilityRole="button"
            accessibilityLabel={OB.skip}
          >
            <Text style={styles.skipText}>{OB.skip}</Text>
          </Pressable>
        </Animated.View>
      </View>
    )
  }

  // First visit: a clear promise, what is inside, one main action and a way to just look around.
  if (onTryNow) {
    return <WelcomeLanding onTryNow={onTryNow} onLookAround={onSkip} onSignIn={onSignIn} />
  }

  return (
    <View style={styles.wrap} testID="welcome-start-gate">
      <Image
        source={COVER.stretch}
        style={styles.gatePhoto}
        resizeMode="cover"
        accessibilityLabel="Someone stretching at their desk by a bright window"
      />
      <Text style={styles.gateTitle} accessibilityRole="header">
        Feel better at work, one minute at a time.
      </Text>
      <Animated.View
        style={[styles.panel, { opacity: gateOp, transform: [{ translateY: gateY }] }]}
        testID="welcome-gate-panel"
      >
        <WebDiv className={Platform.OS === 'web' ? 'praani-glass praani-card-in' : undefined}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>{OB.nameLabel}</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={(t) => onChangeName(t.slice(0, 60))}
              placeholder={OB.namePlaceholder || 'Your name'}
              placeholderTextColor="#5C6F66"
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              accessibilityLabel={OB.nameLabel}
            />

            {showMobile ? (
              <>
                <Text style={[styles.fieldLabel, styles.fieldLabelSpaced]}>{OB.mobileLabel}</Text>
                <View style={styles.phoneRow}>
                  <View style={styles.prefix}>
                    <Text style={styles.prefixText}>+91</Text>
                  </View>
                  <TextInput
                    style={[styles.input, styles.phoneInput]}
                    value={mobile}
                    onChangeText={onChangeMobile}
                    placeholder={OB.mobilePlaceholder || '10-digit mobile'}
                    placeholderTextColor="#5C6F66"
                    keyboardType="number-pad"
                    maxLength={10}
                    accessibilityLabel={OB.mobileLabel}
                  />
                </View>
                {verifiedHint ? <Text style={styles.verifiedHint}>{OB.verifiedHint}</Text> : null}
                {mobileError ? <Text style={styles.errorText}>{mobileError}</Text> : null}
                {onChangeConsent && mobile.length > 0 ? (
                  <Pressable
                    onPress={() => onChangeConsent(!consent)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: consent }}
                    aria-checked={consent}
                    accessibilityLabel={consentText}
                    style={styles.consentRow}
                    testID="welcome-followup-consent"
                  >
                    <View style={[styles.box, consent && styles.boxOn]}>
                      {consent ? <Text style={styles.tick}>✓</Text> : null}
                    </View>
                    <Text style={styles.consentText}>{consentText}</Text>
                  </Pressable>
                ) : null}
              </>
            ) : null}
          </View>

          <View style={[styles.ctaBlock, { marginTop: 18, marginBottom: 0 }]}>
            <Button
              label={primaryLabel === 'Start' ? 'Start my first reset' : primaryLabel}
              onPress={onStart}
            />
            {pendingNote ? <Text style={styles.pendingNote}>{pendingNote}</Text> : null}
          </View>

          <View style={styles.secondaryStack}>
            <Pressable
              onPress={onSkip}
              style={styles.secondaryHit}
              accessibilityRole="button"
              accessibilityLabel={OB.skip}
            >
              <Text style={styles.skipText}>{OB.skip}</Text>
            </Pressable>
            <Pressable
              onPress={onSignIn}
              style={styles.secondaryHit}
              accessibilityRole="button"
              accessibilityLabel="Already a member? Sign in"
            >
              <Text style={styles.signInText}>
                Already a member? <Text style={styles.signInEm}>Sign in</Text>
              </Text>
            </Pressable>
          </View>
          <Text style={styles.privacyLine} testID="welcome-privacy-line">
            What you do in Praani stays with you.
          </Text>
        </WebDiv>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  gatePhoto: { width: '100%', height: 200, borderRadius: 28 },
  gateTitle: {
    marginTop: 22,
    marginBottom: 18,
    color: palette.ink,
    fontFamily: 'Fraunces_400Regular',
    fontSize: 32,
    lineHeight: 38,
  },
  wrapSimple: {
    flexGrow: 1,
    minHeight: 700,
    justifyContent: 'space-between',
    paddingTop: 24,
    paddingBottom: 12,
  },
  simpleStage: { flexGrow: 1, justifyContent: 'center', width: '100%' },
  simpleCta: { width: '100%', alignItems: 'stretch', paddingBottom: 8 },
  privacyLine: {
    width: '100%',
    marginTop: 14,
    textAlign: 'center',
    color: '#4A5E55',
    fontSize: 12.5,
    lineHeight: 18,
    fontFamily: HomeFonts.regular,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 14,
    minHeight: 44,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(16,48,36,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxOn: { backgroundColor: '#1B6B4D', borderColor: '#1B6B4D' },
  tick: { color: '#FFFFFF', fontSize: 13, fontFamily: HomeFonts.semiBold, lineHeight: 16 },
  consentText: {
    flex: 1,
    color: 'rgba(16,48,36,0.92)',
    fontSize: 13,
    lineHeight: 19,
    fontFamily: HomeFonts.regular,
  },
  outlineBtn: {
    minHeight: 52,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(16,48,36,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  outlineText: { color: '#10271E', fontSize: 15, fontFamily: HomeFonts.semiBold },
  tryNow: { width: '100%', marginTop: 4, marginBottom: 18, alignItems: 'stretch' },
  tryNowNote: {
    marginTop: 10,
    textAlign: 'center',
    color: '#4A5E55',
    fontSize: 13,
    fontFamily: HomeFonts.regular,
  },
  wrap: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  wrapIntro: {
    flexGrow: 1,
    minHeight: 640,
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 8,
  },
  introStage: {
    flexGrow: 1,
    justifyContent: 'center',
    width: '100%',
  },
  hero: {
    alignItems: 'center',
    width: '100%',
  },
  heroIntro: {
    paddingTop: 8,
    paddingBottom: 8,
  },
  heroCompact: {
    paddingTop: 8,
    paddingBottom: 4,
  },
  brand: {
    marginBottom: 22,
  },
  logoAura: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  logoAuraCompact: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logoAuraGlow: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(27,107,77,0.077)',
  },
  title: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -0.85,
    color: palette.ink,
    textAlign: 'center',
    marginBottom: 14,
  },
  titleItalic: {
    fontFamily: DisplayFonts.italic,
    fontStyle: 'italic',
    color: palette.ink,
  },
  titleCompact: {
    fontSize: 32,
    lineHeight: 38,
    marginBottom: 10,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: palette.muted,
    textAlign: 'center',
    maxWidth: 300,
  },
  subCompact: {
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 310,
  },
  introCta: {
    width: '100%',
    gap: 8,
    paddingBottom: 12,
  },
  panel: {
    width: '100%',
    marginTop: 18,
    paddingHorizontal: 2,
  },
  optionalNote: { fontSize: 14, color: '#4A5E55', marginTop: 10 },
  ctaBlock: {
    width: '100%',
    gap: 10,
    marginBottom: 20,
  },
  pendingNote: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: palette.muted,
    textAlign: 'center',
  },
  fieldGroup: {
    width: '100%',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: 'rgba(16,48,36,0.05)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(16,48,36,0.06)',
    marginBottom: 6,
  },
  fieldLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: '#4A5E55',
    marginBottom: 6,
  },
  fieldLabelSpaced: {
    marginTop: 16,
  },
  input: {
    width: '100%',
    fontFamily: HomeFonts.regular,
    fontSize: 17,
    color: palette.ink,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(16,48,36,0.16)',
    borderRadius: 0,
    paddingHorizontal: 2,
    paddingTop: 8,
    paddingBottom: 12,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  prefix: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(16,48,36,0.16)',
    borderRadius: 0,
    paddingHorizontal: 2,
    paddingTop: 8,
    paddingBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
  },
  prefixText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: palette.ink,
  },
  phoneInput: {
    flex: 1,
  },
  verifiedHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: palette.ink,
    marginTop: 8,
  },
  errorText: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    color: '#B3362B',
    marginTop: 8,
  },
  secondaryStack: {
    width: '100%',
    alignItems: 'center',
    gap: 2,
    marginTop: 6,
  },
  secondaryHit: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  skipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#4A5E55',
    letterSpacing: 0.1,
  },
  signInText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: palette.muted,
  },
  signInEm: {
    fontFamily: HomeFonts.semiBold,
    color: palette.ink,
  },
})
