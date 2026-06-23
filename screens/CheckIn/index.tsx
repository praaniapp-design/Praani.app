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
  { id: 'calm', label: 'Calm' },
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
    dispatch(logDailyCheckin({ mood, energy: mood, stress, primaryNeed: need }))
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
      <View style={styles.topBar}>
        {step > 0 ? (
          <TouchableOpacity
            onPress={() => setStep(step - 1)}
            style={styles.navBtn}
            accessibilityRole="button"
            accessibilityLabel="Go back a step"
          >
            <Text style={styles.navText}>Back</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.navBtn} />
        )}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.navBtn}
          accessibilityRole="button"
          accessibilityLabel="Close check-in"
        >
          <Text style={styles.navText}>Close</Text>
        </TouchableOpacity>
      </View>

      {step === 0 && (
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
                accessibilityLabel={m.label}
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
              accessibilityRole="button"
              accessibilityState={{ selected: need === n.id }}
              accessibilityLabel={n.label}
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
                accessibilityRole="button"
                accessibilityState={{ selected: stress === n }}
                accessibilityLabel={`Stress level ${n} of 10`}
              />
            ))}
          </View>
          <TouchableOpacity style={styles.cta} onPress={finish}>
            <Text style={styles.ctaText}>Start my reset</Text>
          </TouchableOpacity>
        </View>
      )}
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
  navBtn: { padding: 8 },
  navText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.textMuted,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 24,
    color: '#FFFFFF',
    marginBottom: 20,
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
})
