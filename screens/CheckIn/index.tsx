import React, { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { logDailyCheckin } from '../../redux/moodSlice'
import type { PrimaryNeed } from '../../redux/moodSlice'
import { recommendFromCheckin } from '../../utils/wellnessRecommender'
import type { MainStackParamList } from '../../types'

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

const NEEDS: { id: PrimaryNeed; label: string }[] = [
  { id: 'calm', label: 'Calm down' },
  { id: 'focus', label: 'Focus' },
  { id: 'energy', label: 'Energy' },
  { id: 'rest', label: 'Rest' },
  { id: 'clarity', label: 'Clarity' },
]

export default function CheckInScreen({ navigation }: Props) {
  const dispatch = useAppDispatch()
  const [step, setStep] = useState(0)
  const [mood, setMood] = useState(3)
  const [need, setNeed] = useState<PrimaryNeed>('calm')
  const [stress, setStress] = useState(5)

  const finish = () => {
    dispatch(
      logDailyCheckin({
        mood,
        energy: mood,
        stress,
        primaryNeed: need,
      })
    )
    const rec = recommendFromCheckin(need, stress, new Date().getHours())
    navigation.goBack()
    if (rec.route === 'BreathingSession' && rec.params) {
      navigation.navigate('BreathingSession', rec.params as MainStackParamList['BreathingSession'])
      return
    }
    if (rec.route === 'GuidedSession' && rec.params) {
      navigation.navigate('GuidedSession', rec.params as MainStackParamList['GuidedSession'])
      return
    }
    if (rec.route === 'SoundTherapy') {
      navigation.navigate('SoundTherapy')
      return
    }
    navigation.navigate(rec.route as 'MeditoHome')
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.close}>
        <Text style={styles.closeText}>Close</Text>
      </TouchableOpacity>

      {step === 0 && (
        <View style={styles.body}>
          <Text style={styles.title}>How do you feel?</Text>
          <View style={styles.row}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.value}
                style={[styles.chip, mood === m.value && styles.chipOn]}
                onPress={() => setMood(m.value)}
              >
                <Text style={[styles.chipText, mood === m.value && styles.chipTextOn]}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.cta} onPress={() => setStep(1)}>
            <Text style={styles.ctaText}>Next</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 1 && (
        <View style={styles.body}>
          <Text style={styles.title}>What do you need today?</Text>
          {NEEDS.map((n) => (
            <TouchableOpacity
              key={n.id}
              style={[styles.option, need === n.id && styles.optionOn]}
              onPress={() => setNeed(n.id)}
            >
              <Text style={styles.optionText}>{n.label}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.cta} onPress={() => setStep(2)}>
            <Text style={styles.ctaText}>Next</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 2 && (
        <View style={styles.body}>
          <Text style={styles.title}>Stress level: {stress}/10</Text>
          <View style={styles.stressRow}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.stressDot, stress >= n && styles.stressDotOn]}
                onPress={() => setStress(n)}
              />
            ))}
          </View>
          <TouchableOpacity style={styles.cta} onPress={finish}>
            <Text style={styles.ctaText}>See my recommendation</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppTheme.hub.appBackground, padding: 24 },
  close: { alignSelf: 'flex-end', padding: 8 },
  closeText: { fontFamily: HomeFonts.semiBold, color: AppTheme.hub.textMuted },
  body: { flex: 1, justifyContent: 'center' },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 24,
    color: AppTheme.hub.text,
    marginBottom: 20,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
  },
  chipOn: { backgroundColor: AppTheme.hub.accent, borderColor: AppTheme.hub.accent },
  chipText: { fontFamily: HomeFonts.semiBold, fontSize: 13, color: AppTheme.hub.textSecondary },
  chipTextOn: { color: AppTheme.dark.background },
  option: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
    marginBottom: 8,
  },
  optionOn: {
    borderColor: AppTheme.colors.brand.primary,
    backgroundColor: AppTheme.hub.accentSoft,
  },
  optionText: { fontFamily: HomeFonts.semiBold, fontSize: 16, color: AppTheme.hub.text },
  stressRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 32 },
  stressDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: AppTheme.hub.surfaceMuted,
  },
  stressDotOn: { backgroundColor: AppTheme.colors.brand.primary },
  cta: {
    backgroundColor: AppTheme.colors.brand.primary,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  ctaText: { fontFamily: HomeFonts.bold, fontSize: 16, color: '#fff' },
})
