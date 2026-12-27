import React, { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { webMaxWidth } from '../../constants/responsive'
import { HomeLeafButton } from '../../components/home/studio/HomeLeafButton'
import { HeaderBackButton } from '../../components/ui/HeaderBackButton'
import { flowStepsSummary } from '../../data/resetProtocols'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { logDailyCheckin } from '../../redux/moodSlice'
import type { CheckinReason, PrimaryNeed } from '../../redux/moodSlice'
import { getMoodPrescription } from '../../utils/moodFlowEngine'
import { startResetFlow } from '../../utils/resetFlowNavigation'
import { goBackOrHome } from '../../utils/navigateToMain'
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
      if (id === 'unspecified') {
        return ['unspecified']
      }
      const without = prev.filter((r) => r !== 'unspecified' && r !== id)
      if (prev.includes(id)) {
        return without
      }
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
    navigatePrescription(navigation, prescription.quick)
  }

  const goNext = () => setStep((s) => Math.min(s + 1, STEPS.length - 1))
  const goBack = () => setStep((s) => Math.max(s - 1, 0))

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.shell}>
        <View style={styles.topBar}>
          {step > 0 ? (
            <HeaderBackButton
              onPress={goBack}
              color={PraaniTheme.ink}
              accessibilityLabel="Go back a step"
            />
          ) : (
            <View style={styles.navSpacer} />
          )}
          <Text style={styles.progress}>
            {step + 1} / {STEPS.length}
          </Text>
          <TouchableOpacity
            onPress={() => goBackOrHome(navigation)}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close check-in"
          >
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${((step + 1) / STEPS.length) * 100}%` }]} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {stepId === 'mood' && (
            <View style={styles.body}>
              <Text style={styles.title}>How do you feel?</Text>
              <View style={styles.chipRow}>
                {MOODS.map((m) => (
                  <TouchableOpacity
                    key={m.value}
                    style={[styles.chip, mood === m.value && styles.chipOn]}
                    onPress={() => setMood(m.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: mood === m.value }}
                    aria-pressed={mood === m.value}
                    accessibilityLabel={m.label}
                  >
                    <Text style={[styles.chipText, mood === m.value && styles.chipTextOn]}>
                      {m.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <HomeLeafButton label="Next" onPress={goNext} showPlay={false} fullWidth />
            </View>
          )}

          {stepId === 'energy' && (
            <View style={styles.body}>
              <Text style={styles.title}>Energy level?</Text>
              <View style={styles.chipRow}>
                {ENERGIES.map((e) => (
                  <TouchableOpacity
                    key={e.value}
                    style={[styles.chip, energy === e.value && styles.chipOn]}
                    onPress={() => setEnergy(e.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: energy === e.value }}
                    aria-pressed={energy === e.value}
                    accessibilityLabel={e.label}
                  >
                    <Text style={[styles.chipText, energy === e.value && styles.chipTextOn]}>
                      {e.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <HomeLeafButton label="Next" onPress={goNext} showPlay={false} fullWidth />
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
                  aria-pressed={need === n.id}
                  accessibilityLabel={n.label}
                >
                  <Text style={[styles.optionText, need === n.id && styles.optionTextOn]}>
                    {n.label}
                  </Text>
                </TouchableOpacity>
              ))}
              <HomeLeafButton label="Next" onPress={goNext} showPlay={false} fullWidth />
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
                    aria-pressed={stress === n}
                    accessibilityLabel={`Stress level ${n} of 10`}
                  />
                ))}
              </View>
              <HomeLeafButton label="Next" onPress={goNext} showPlay={false} fullWidth />
            </View>
          )}

          {stepId === 'reasons' && (
            <View style={styles.body}>
              <Text style={styles.title}>What’s weighing on you?</Text>
              <Text style={styles.hint}>Optional</Text>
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
                      aria-pressed={on}
                      accessibilityLabel={r.label}
                    >
                      <Text style={[styles.chipText, on && styles.chipTextOn]}>{r.label}</Text>
                    </TouchableOpacity>
                  )
                })}
              </View>
              <HomeLeafButton label="Continue" onPress={goNext} showPlay={false} fullWidth />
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

              <HomeLeafButton
                label="Start"
                onPress={startFlow}
                accessibilityLabel="Start"
                fullWidth
              />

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
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: PraaniTheme.canvas,
  },
  shell: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    ...webMaxWidth(560),
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 8,
  },
  navSpacer: {
    width: 44,
    height: 44,
  },
  closeBtn: {
    minWidth: 64,
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  closeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HomeStudioTheme.leaf,
  },
  progress: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 0.2,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: HomeStudioTheme.muted,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: HomeStudioTheme.leaf,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 24,
    paddingTop: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 34,
    marginBottom: 8,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 22,
    lineHeight: 20,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: HomeStudioTheme.leaf,
    marginBottom: 8,
  },
  intent: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginBottom: 10,
  },
  meta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    marginBottom: 16,
  },
  whyCard: {
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    padding: 16,
    gap: 10,
    marginBottom: 24,
    ...PraaniTheme.shadowCard,
  },
  whyLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.ink,
    lineHeight: 20,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(16,48,36,0.12)',
    backgroundColor: HomeStudioTheme.muted,
  },
  chipOn: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
  },
  chipTextOn: {
    color: '#FFFFFF',
  },
  option: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    marginBottom: 10,
    ...PraaniTheme.shadowCard,
  },
  optionOn: {
    borderColor: HomeStudioTheme.leaf,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  optionText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  optionTextOn: {
    color: HomeStudioTheme.forest,
  },
  stressRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 32,
  },
  stressDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: HomeStudioTheme.muted,
    borderWidth: 1,
    borderColor: 'rgba(16,48,36,0.12)',
  },
  stressDotOn: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  secondaryCta: {
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryCtaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
  },
})
