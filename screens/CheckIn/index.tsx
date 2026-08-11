import React, { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { flowStepsSummary } from '../../data/resetProtocols'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { logDailyCheckin } from '../../redux/moodSlice'
import type { CheckinReason, PrimaryNeed } from '../../redux/moodSlice'
import { getMoodPrescription } from '../../utils/moodFlowEngine'
import { startResetFlow } from '../../utils/resetFlowNavigation'
import type { MainStackParamList } from '../../types'
import { navigatePrescription } from '../../utils/homePrescription'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'CheckIn'>
}

const MOODS = [
  { value: 1, label: 'Rough' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Okay' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Great' },
]

const ENERGIES = [
  { value: 1, label: 'Drained' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Okay' },
  { value: 4, label: 'Steady' },
  { value: 5, label: 'Charged' },
]

const NEEDS: { id: PrimaryNeed; label: string }[] = [
  { id: 'calm', label: 'Calm' },
  { id: 'focus', label: 'Focus' },
  { id: 'energy', label: 'Energy' },
  { id: 'rest', label: 'Rest' },
  { id: 'clarity', label: 'Clarity' },
]

const REASONS: { id: CheckinReason; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'body', label: 'Body' },
  { id: 'people', label: 'People' },
  { id: 'overwhelm', label: 'Overwhelm' },
  { id: 'unspecified', label: 'Nothing specific' },
]

type StepId = 'mood' | 'energy' | 'need' | 'stress' | 'reasons' | 'finish'

const STEPS: StepId[] = ['mood', 'energy', 'need', 'stress', 'reasons', 'finish']

export default function CheckInScreen({ navigation }: Props) {
  const dispatch = useAppDispatch()
  const [step, setStep] = useState(0)
  const [mood, setMood] = useState(3)
  const [energy, setEnergy] = useState(3)
  const [need, setNeed] = useState<PrimaryNeed>('calm')
  const [stress, setStress] = useState(5)
  const [reasons, setReasons] = useState<CheckinReason[]>([])

  const stepId = STEPS[step]

  const prescription = useMemo(
    () =>
      getMoodPrescription({
        checkin: { mood, energy, stress, primaryNeed: need },
        hour: new Date().getHours(),
      }),
    [mood, energy, stress, need]
  )

  const toggleReason = (id: CheckinReason) => {
    setReasons((prev) => {
      if (id === 'unspecified') return ['unspecified']
      const without = prev.filter((r) => r !== 'unspecified' && r !== id)
      if (prev.includes(id)) return without
      return [...without, id]
    })
  }

  const persistCheckin = (prescribedFlowId: string) => {
    dispatch(
      logDailyCheckin({
        mood,
        energy,
        stress,
        primaryNeed: need,
        reasons: reasons.length ? reasons : undefined,
        prescribedFlowId,
      })
    )
  }

  const startFlow = () => {
    persistCheckin(prescription.flow.id)
    startResetFlow(dispatch, navigation, prescription.flow.id, prescription.flow.steps)
  }

  const startQuick = () => {
    persistCheckin(prescription.flow.id)
    navigation.goBack()
    navigatePrescription(navigation, prescription.quick)
  }

  const goNext = () => setStep((s) => Math.min(s + 1, STEPS.length - 1))
  const goBack = () => setStep((s) => Math.max(s - 1, 0))

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        {step > 0 ? (
          <TouchableOpacity
            onPress={goBack}
            style={styles.navBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back a step"
          >
            <Text style={styles.navText}>Back</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.navBtn} />
        )}
        <Text style={styles.progress}>
          {step + 1}/{STEPS.length}
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.navBtn}
          accessibilityRole="button"
          accessibilityLabel="Close check-in"
        >
          <Text style={styles.navText}>Close</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {stepId === 'mood' && (
          <View style={styles.body}>
            <Text style={styles.title}>How do you feel?</Text>
            <Text style={styles.hint}>Your overall mood right now</Text>
            <View style={styles.chipRow}>
              {MOODS.map((m) => (
                <TouchableOpacity
                  key={m.value}
                  style={[styles.chip, mood === m.value && styles.chipOn]}
                  onPress={() => setMood(m.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: mood === m.value }}
                  accessibilityLabel={m.label}
                >
                  <Text style={[styles.chipText, mood === m.value && styles.chipTextOn]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.cta} onPress={goNext}>
              <Text style={styles.ctaText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {stepId === 'energy' && (
          <View style={styles.body}>
            <Text style={styles.title}>Energy level?</Text>
            <Text style={styles.hint}>Separate from mood — how fueled do you feel?</Text>
            <View style={styles.chipRow}>
              {ENERGIES.map((e) => (
                <TouchableOpacity
                  key={e.value}
                  style={[styles.chip, energy === e.value && styles.chipOn]}
                  onPress={() => setEnergy(e.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: energy === e.value }}
                  accessibilityLabel={e.label}
                >
                  <Text style={[styles.chipText, energy === e.value && styles.chipTextOn]}>
                    {e.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.cta} onPress={goNext}>
              <Text style={styles.ctaText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {stepId === 'need' && (
          <View style={styles.body}>
            <Text style={styles.title}>What do you need today?</Text>
            {NEEDS.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={[styles.option, need === n.id && styles.optionOn]}
                onPress={() => setNeed(n.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: need === n.id }}
                accessibilityLabel={n.label}
              >
                <Text style={styles.optionText}>{n.label}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.cta} onPress={goNext}>
              <Text style={styles.ctaText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {stepId === 'stress' && (
          <View style={styles.body}>
            <Text style={styles.title}>Stress level: {stress}/10</Text>
            <View style={styles.stressRow}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[styles.stressDot, stress >= n && styles.stressDotOn]}
                  onPress={() => setStress(n)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: stress === n }}
                  accessibilityLabel={`Stress level ${n} of 10`}
                />
              ))}
            </View>
            <TouchableOpacity style={styles.cta} onPress={goNext}>
              <Text style={styles.ctaText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {stepId === 'reasons' && (
          <View style={styles.body}>
            <Text style={styles.title}>What’s weighing on you?</Text>
            <Text style={styles.hint}>Optional — pick any that fit</Text>
            <View style={styles.chipRow}>
              {REASONS.map((r) => {
                const on = reasons.includes(r.id)
                return (
                  <TouchableOpacity
                    key={r.id}
                    style={[styles.chip, on && styles.chipOn]}
                    onPress={() => toggleReason(r.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={r.label}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>{r.label}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
            <TouchableOpacity style={styles.cta} onPress={goNext}>
              <Text style={styles.ctaText}>See my flow</Text>
            </TouchableOpacity>
          </View>
        )}

        {stepId === 'finish' && (
          <View style={styles.body}>
            <Text style={styles.eyebrow}>FOR YOU NOW</Text>
            <Text style={styles.title}>{prescription.flow.title}</Text>
            <Text style={styles.intent}>{prescription.flow.intent}</Text>
            <Text style={styles.meta}>
              {prescription.flow.totalMinutesLabel} · {flowStepsSummary(prescription.flow.steps)}
            </Text>

            <View style={styles.whyCard}>
              {prescription.stepWhys.map((why, i) => (
                <Text key={`${i}-${why.slice(0, 12)}`} style={styles.whyLine}>
                  {i + 1}. {why}
                </Text>
              ))}
            </View>

            <TouchableOpacity style={styles.cta} onPress={startFlow} accessibilityRole="button">
              <Text style={styles.ctaText}>Start mood flow</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryCta}
              onPress={startQuick}
              accessibilityRole="button"
              accessibilityLabel={`Quick session: ${prescription.quick.title}`}
            >
              <Text style={styles.secondaryCtaText}>Quick only · {prescription.quick.title}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const TEAL = '#5CE1E6'

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppTheme.hub.appBackground,
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  navBtn: { padding: 8, minWidth: 64 },
  navText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.textMuted,
  },
  progress: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 24,
    paddingTop: 12,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 24,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 20,
    lineHeight: 20,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: TEAL,
    marginBottom: 8,
  },
  intent: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: 'rgba(255,255,255,0.72)',
    lineHeight: 22,
    marginBottom: 10,
  },
  meta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 16,
  },
  whyCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 14,
    gap: 10,
    marginBottom: 24,
  },
  whyLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
    lineHeight: 18,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 28,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  chipOn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.55)',
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.50)',
  },
  chipTextOn: {
    color: '#FFFFFF',
  },
  option: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginBottom: 8,
  },
  optionOn: {
    borderColor: TEAL,
    backgroundColor: 'rgba(92,225,230,0.08)',
  },
  optionText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  stressRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 32,
  },
  stressDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  stressDotOn: {
    backgroundColor: TEAL,
    borderColor: TEAL,
  },
  cta: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 17,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#0A0B14',
  },
  secondaryCta: {
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryCtaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: TEAL,
  },
})
