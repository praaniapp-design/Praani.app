import React, { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { markDeviceWelcomeComplete, setDisplayName, setUsername } from '../../redux/billingSlice'
import { completeOnboarding, setOnboardingGoal } from '../../redux/moodSlice'
import { setWellnessPrefs } from '../../redux/wellnessCoachSlice'
import type { AvailableMinutes } from '../../redux/wellnessCoachSlice'
import { isValidIndianMobile, normalizeIndianMobile } from '../../services/billing/indianPhone'
import { captureOnboardingLead } from '../../services/billing/captureOnboardingLead'
import { queueOpenMemberSignIn } from '../../services/billing/queueOpenMemberSignIn'
import { PraaniLogo } from '../../components/brand/PraaniLogo'
import { Icon } from '../../components/ui/Icon'
import { Button } from '../../components/ui/Button'
import { ProductCopy } from '../../constants/ProductCopy'

type Step = 'welcome' | 'guide' | 'wellness-prefs' | 'membership' | 'details'

// ─── Wellness prefs step data ─────────────────────────────────────────────────

type GoalOption = {
  id: 'stress' | 'focus' | 'sleep' | 'anxiety' | 'general'
  label: string
  icon: 'body-outline' | 'moon-outline' | 'bulb-outline' | 'heart-outline' | 'leaf-outline'
}

const GOAL_OPTIONS: GoalOption[] = [
  { id: 'stress', label: 'Reduce stress', icon: 'body-outline' },
  { id: 'general', label: 'Move more', icon: 'body-outline' },
  { id: 'sleep', label: 'Sleep better', icon: 'moon-outline' },
  { id: 'focus', label: 'Build focus', icon: 'bulb-outline' },
  { id: 'anxiety', label: 'Find calm', icon: 'heart-outline' },
]

const TIME_OPTIONS: { minutes: AvailableMinutes; label: string; sub: string }[] = [
  { minutes: 2, label: '2 min', sub: 'Very quick' },
  { minutes: 5, label: '5 min', sub: 'Short break' },
  { minutes: 10, label: '10 min', sub: 'Focused time' },
  { minutes: 20, label: '20 min', sub: 'Deep session' },
]

const CTA_FILL = PraaniTheme.primary

const GUIDE_POINTS = [
  {
    icon: 'play-circle-outline' as const,
    title: 'Start with Daily Flow',
    body: 'One guided routine on Home — movement, breath, and calm in order.',
  },
  {
    icon: 'musical-notes-outline' as const,
    title: 'Meditate and Sounds',
    body: 'Guided audio lives under Meditate. Background loops are in the Sounds tab.',
  },
  {
    icon: 'walk-outline' as const,
    title: 'Walk anytime',
    body: 'Tap Walk in the bottom bar for a mindful walking timer.',
  },
]

export default function OnboardingFlow() {
  const dispatch = useAppDispatch()
  const [step, setStep] = useState<Step>('welcome')
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState<string | null>(null)
  // Wellness prefs step state
  const [selectedGoal, setSelectedGoal] = useState<GoalOption['id'] | null>(null)
  const [selectedMinutes, setSelectedMinutes] = useState<AvailableMinutes | null>(null)

  const enterStudio = () => {
    const trimmedName = name.trim()
    const digits = normalizeIndianMobile(mobile)
    dispatch(setDisplayName(trimmedName.length ? trimmedName : null))
    dispatch(setUsername(isValidIndianMobile(digits) ? digits : null))
    void captureOnboardingLead({
      fullName: trimmedName,
      mobile: isValidIndianMobile(digits) ? digits : null,
    })
    dispatch(completeOnboarding())
    dispatch(markDeviceWelcomeComplete())
  }

  const onDetailsContinue = () => {
    const typed = mobile.trim()
    if (typed && !isValidIndianMobile(typed)) {
      setError('Use a 10-digit Indian mobile number, or leave it blank.')
      return
    }
    setError(null)
    enterStudio()
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[HabitTheme.bgElevated, PraaniTheme.canvas, PraaniTheme.canvas]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {step === 'welcome' ? (
              <View style={styles.step}>
                <PraaniLogo size={96} style={styles.logo} />
                <Text style={styles.eyebrow}>WELCOME</Text>
                <Text style={styles.sub}>
                  Yoga, breath, meditation, and calm sounds — start with Daily Flow on Home, then
                  explore when you are ready.
                </Text>
                <Pressable
                  style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                  onPress={() => setStep('guide')}
                  accessibilityRole="button"
                  accessibilityLabel="See how it works"
                >
                  <Text style={styles.ctaText}>See how it works</Text>
                </Pressable>
              </View>
            ) : step === 'guide' ? (
              <View style={styles.step}>
                <Text style={styles.eyebrow}>HOW PRAANI WORKS</Text>
                <Text style={styles.title}>Three ways to begin</Text>
                <View style={styles.guideList}>
                  {GUIDE_POINTS.map((point) => (
                    <View key={point.title} style={styles.guideRow}>
                      <View style={styles.guideIcon}>
                        <Icon name={point.icon} size={20} color={PraaniTheme.primary} />
                      </View>
                      <View style={styles.guideCopy}>
                        <Text style={styles.guideTitle}>{point.title}</Text>
                        <Text style={styles.guideBody}>{point.body}</Text>
                      </View>
                    </View>
                  ))}
                </View>
                <Pressable
                  style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                  onPress={() => setStep('wellness-prefs')}
                  accessibilityRole="button"
                  accessibilityLabel="Continue"
                >
                  <Text style={styles.ctaText}>Continue</Text>
                </Pressable>
              </View>
            ) : step === 'wellness-prefs' ? (
              <View style={styles.step}>
                <Text style={styles.eyebrow}>PERSONALISE</Text>
                <Text style={styles.title}>What would you like to work on?</Text>
                <View style={styles.pillGrid}>
                  {GOAL_OPTIONS.map((g) => (
                    <Pressable
                      key={g.id}
                      style={({ pressed }) => [
                        styles.goalPill,
                        selectedGoal === g.id && styles.goalPillSelected,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => setSelectedGoal(g.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selectedGoal === g.id }}
                      accessibilityLabel={g.label}
                    >
                      <Icon
                        name={g.icon}
                        size={18}
                        color={selectedGoal === g.id ? '#FFFFFF' : PraaniTheme.primary}
                      />
                      <Text
                        style={[
                          styles.goalPillText,
                          selectedGoal === g.id && styles.goalPillTextSelected,
                        ]}
                      >
                        {g.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={[styles.title, styles.titleSpacedTop]}>
                  How much time can you spare?
                </Text>
                <View style={styles.timeRow}>
                  {TIME_OPTIONS.map((t) => (
                    <Pressable
                      key={t.minutes}
                      style={({ pressed }) => [
                        styles.timePill,
                        selectedMinutes === t.minutes && styles.timePillSelected,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => setSelectedMinutes(t.minutes)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selectedMinutes === t.minutes }}
                      accessibilityLabel={`${t.label} ${t.sub}`}
                    >
                      <Text
                        style={[
                          styles.timePillLabel,
                          selectedMinutes === t.minutes && styles.timePillLabelSelected,
                        ]}
                      >
                        {t.label}
                      </Text>
                      <Text
                        style={[
                          styles.timePillSub,
                          selectedMinutes === t.minutes && styles.timePillSubSelected,
                        ]}
                      >
                        {t.sub}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Pressable
                  style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                  onPress={() => {
                    if (selectedGoal) {
                      dispatch(setOnboardingGoal(selectedGoal))
                    }
                    dispatch(
                      setWellnessPrefs({
                        availableMinutes: selectedMinutes ?? 5,
                        preferredSlot: 'workday',
                      })
                    )
                    setStep('membership')
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Continue"
                >
                  <Text style={styles.ctaText}>Continue</Text>
                </Pressable>
                <Pressable
                  onPress={() => setStep('membership')}
                  style={styles.linkBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Skip this step"
                >
                  <Text style={styles.linkText}>Skip</Text>
                </Pressable>
              </View>
            ) : step === 'membership' ? (
              <View style={styles.step}>
                <Text style={styles.eyebrow}>MEMBERSHIP</Text>
                <Text style={styles.title}>{ProductCopy.membership.headline}</Text>
                <View style={styles.guideList}>
                  <View style={styles.guideRow}>
                    <View style={styles.guideIcon}>
                      <Icon name="leaf-outline" size={20} color={PraaniTheme.primary} />
                    </View>
                    <View style={styles.guideCopy}>
                      <Text style={styles.guideTitle}>{ProductCopy.paywall.onboardingFree}</Text>
                      <Text style={styles.guideBody}>{ProductCopy.paywall.onboardingFreeLine}</Text>
                    </View>
                  </View>
                  <View style={styles.guideRow}>
                    <View style={styles.guideIcon}>
                      <Icon name="medal-outline" size={20} color={PraaniTheme.primary} />
                    </View>
                    <View style={styles.guideCopy}>
                      <Text style={styles.guideTitle}>{ProductCopy.paywall.onboardingMember}</Text>
                      <Text style={styles.guideBody}>
                        {ProductCopy.paywall.onboardingMemberLine}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.ctaStack}>
                  <Button
                    label={ProductCopy.paywall.onboardingStart}
                    onPress={() => setStep('details')}
                    fullWidth
                  />
                  <Button
                    label={ProductCopy.paywall.onboardingSignIn}
                    onPress={() => {
                      queueOpenMemberSignIn(dispatch)
                      enterStudio()
                    }}
                    variant="secondary"
                    fullWidth
                  />
                </View>
              </View>
            ) : (
              <View style={styles.step}>
                <PraaniLogo size={72} style={styles.logoSmall} />
                <Text style={styles.eyebrow}>OPTIONAL</Text>
                <Text style={styles.title}>Anything we should call you?</Text>
                <Text style={styles.sub}>Optional.</Text>

                <View style={styles.form}>
                  <Text style={styles.label}>Name</Text>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    placeholderTextColor={PraaniTheme.muted}
                    autoCapitalize="words"
                  />
                  <Text style={styles.label}>Mobile</Text>
                  <View style={styles.phoneRow}>
                    <Text style={styles.prefix}>+91</Text>
                    <TextInput
                      style={[styles.input, styles.phoneInput]}
                      value={mobile}
                      onChangeText={(t) => {
                        setMobile(t.replace(/\D/g, '').slice(0, 10))
                        setError(null)
                      }}
                      placeholder="10-digit number"
                      placeholderTextColor={PraaniTheme.muted}
                      keyboardType="number-pad"
                      maxLength={10}
                    />
                  </View>
                  {error ? <Text style={styles.error}>{error}</Text> : null}
                  <Pressable
                    style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                    onPress={onDetailsContinue}
                    accessibilityRole="button"
                    accessibilityLabel="Enter the studio"
                  >
                    <Text style={styles.ctaText}>Enter the studio</Text>
                  </Pressable>
                  <Pressable
                    onPress={enterStudio}
                    style={styles.linkBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Skip for now"
                  >
                    <Text style={styles.linkText}>Skip for now</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  flex: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 32,
    minHeight: '100%',
  },
  step: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 12,
  },
  ctaStack: {
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
  logo: {
    marginBottom: 24,
  },
  logoSmall: {
    marginBottom: 20,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: PraaniTheme.primary,
    marginBottom: 12,
    textAlign: 'center',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    marginBottom: 10,
    textAlign: 'center',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginBottom: 28,
    textAlign: 'center',
    maxWidth: 340,
  },
  guideList: {
    width: '100%',
    gap: 14,
    marginBottom: 28,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  guideIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.accentWash,
  },
  guideCopy: {
    flex: 1,
  },
  guideTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
    marginBottom: 4,
  },
  guideBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 18,
  },
  form: {
    width: '100%',
    alignSelf: 'stretch',
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginBottom: 8,
  },
  input: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    marginBottom: 16,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.card,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  prefix: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: PraaniTheme.ink,
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  phoneInput: { flex: 1, marginBottom: 0 },
  cta: {
    backgroundColor: CTA_FILL,
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
    ...PraaniTheme.shadowCard,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  pressed: { opacity: 0.9 },
  linkBtn: { alignItems: 'center', paddingVertical: 16 },
  linkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  titleSpacedTop: {
    marginTop: 24,
  },
  // ── Wellness prefs step ──────────────────────────────────────
  pillGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
    justifyContent: 'center',
  },
  goalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.card,
  },
  goalPillSelected: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },
  goalPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
  goalPillTextSelected: {
    color: HomeStudioTheme.cream,
  },
  timeRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 28,
  },
  timePill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  timePillSelected: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },
  timePillLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: PraaniTheme.ink,
    lineHeight: 20,
  },
  timePillLabelSelected: {
    color: HomeStudioTheme.cream,
  },
  timePillSub: {
    fontFamily: HomeFonts.regular,
    fontSize: 10,
    color: PraaniTheme.sub,
    lineHeight: 14,
  },
  timePillSubSelected: {
    color: HomeStudioTheme.glassSurface,
  },
  // ─────────────────────────────────────────────────────────────
  error: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#B91C1C',
    marginBottom: 8,
    textAlign: 'center',
  },
})
