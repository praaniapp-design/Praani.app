import React, { useCallback, useEffect } from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { BreathingExercise } from '../components/breathing/BreathingExercise'
import { HomeFonts } from '../constants/HomeTypography'
import { BreatheSessionTheme } from '../constants/BreatheSessionTheme'
import { getTechniqueById, MORNING_ROUTINE } from '../data/breathingTechniques'
import YogaTheme from '../constants/YogaTheme'
import type { MainStackParamList } from '../types'
import type { RootState } from '../redux/store'
import { canAccessBreathingTechnique } from '../services/billing/contentAccess'
import { usePaywall } from '../components/billing/BillingPaywallProvider'
import { useContentAccess } from '../hooks/useContentAccess'
import { useSelector } from 'react-redux'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingSession'>
  route: RouteProp<MainStackParamList, 'BreathingSession'>
}

export default function BreathingSessionScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets()
  const { openPaywall } = usePaywall()
  const { tryBreathingTechnique } = useContentAccess()
  const allowed = useSelector((s: RootState) =>
    canAccessBreathingTechnique(s, route.params.techniqueId)
  )

  useEffect(() => {
    if (allowed) return
    openPaywall()
    navigation.goBack()
  }, [allowed, navigation, openPaywall])

  const technique = getTechniqueById(route.params.techniqueId)
  const durationSec = route.params.durationSec ?? technique?.defaultDurationSec ?? 120

  const programStepIndex = route.params.programStepIndex
  const programId = route.params.programId

  const handleSessionComplete = useCallback(() => {
    if (programId === 'morning' && programStepIndex === 0) {
      const next = MORNING_ROUTINE.steps[1]
      if (!tryBreathingTechnique(next.techniqueId)) {
        navigation.goBack()
        return
      }
      navigation.replace('BreathingSession', {
        techniqueId: next.techniqueId,
        durationSec: next.durationSec,
        programId: 'morning',
        programStepIndex: 1,
      })
      return
    }
    navigation.goBack()
  }, [navigation, programId, programStepIndex, tryBreathingTechnique])

  if (!allowed) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  if (!technique) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.error}>Technique not found</Text>
      </SafeAreaView>
    )
  }

  const isMorningStep1 = programId === 'morning' && programStepIndex === 0
  const isMorningStep2 = programId === 'morning' && programStepIndex === 1

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={[styles.topBar, { paddingTop: insets.top > 0 ? 4 : 12 }]}>
        <View style={styles.topBarText}>
          {isMorningStep1 || isMorningStep2 ? (
            <Text style={styles.eyebrow}>
              {isMorningStep1 ? 'Morning reset · Step 1 of 2' : 'Morning reset · Step 2 of 2'}
            </Text>
          ) : null}
          <Text style={styles.title} numberOfLines={1}>
            {technique.name}
          </Text>
          <Text style={styles.pattern}>{technique.timingLabel}</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.closeBtn}
          accessibilityLabel="Close session"
          hitSlop={12}
        >
          <Ionicons name="close" size={22} color="rgba(255,255,255,0.9)" />
        </TouchableOpacity>
      </View>

      <BreathingExercise
        technique={technique}
        initialDurationSec={durationSec}
        onSessionComplete={handleSessionComplete}
        continueLabel={isMorningStep1 ? 'Continue to step 2' : 'Done'}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BreatheSessionTheme.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    zIndex: 10,
  },
  topBarText: {
    flex: 1,
    paddingRight: 12,
    gap: 2,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: BreatheSessionTheme.accentTeal,
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: BreatheSessionTheme.text,
    letterSpacing: -0.5,
  },
  pattern: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheSessionTheme.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  error: {
    padding: YogaTheme.spacing.lg,
    color: '#fff',
    fontFamily: HomeFonts.medium,
  },
})
