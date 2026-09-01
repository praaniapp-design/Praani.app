import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MNCBioVisualizerHero } from '../../../components/home/mnc/MNCBioVisualizerHero'
import { MNCBiometricMetricsGrid } from '../../../components/home/mnc/MNCBiometricMetricsGrid'
import { MNCModeSelectorGrid } from '../../../components/home/mnc/MNCModeSelectorGrid'
import { SanctumRitualFlowCard } from '../../../components/home/sanctum/SanctumRitualFlowCard'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList } from '../../../types'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

function SectionHeader({ label, sub }: { label: string; sub: string }) {
  return (
    <View style={sh.wrap}>
      <Text style={sh.label}>{label}</Text>
      <Text style={sh.sub}>{sub}</Text>
    </View>
  )
}

const sh = StyleSheet.create({
  wrap: { marginTop: 24, marginBottom: 12 },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#06B6D4',
    textTransform: 'uppercase',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: 3,
    lineHeight: 18,
  },
})

export function HomeConceptMNCTopTier({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const dispatch = useAppDispatch()
  const { displayName } = useEntitlements()
  const { openModality, startPrescription, openCheckIn } = useHomeConceptNav()
  const {
    dayPhase,
    currentStreak,
    minutesToday,
    goalMinutes,
    daysThisWeek,
    completedSessions,
    prescription,
  } = useHomeConceptState()

  const scrollY = useSharedValue(0)

  const backdropStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scrollY.value * -0.25 }],
  }))

  return (
    <View style={styles.root}>
      {/* ── Dynamic Parallax Backdrop ───────────────────────── */}
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]} pointerEvents="none">
        <HomeEveningBackdrop phase={dayPhase} />
      </Animated.View>

      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{ paddingTop: insets.top + 8, paddingBottom: 50 }}
        scrollY={scrollY}
      >
        {/* ── 1. Interactive Living Bio-Visualizer Hero ──────── */}
        <MNCBioVisualizerHero
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
          minutesToday={minutesToday}
          goalMinutes={goalMinutes}
          onStartMainSession={() => startPrescription(prescription)}
          onOpenCheckIn={openCheckIn}
        />

        {/* ── 2. Biometric Performance Matrix ─────────────────── */}
        <MNCBiometricMetricsGrid
          minutesToday={minutesToday}
          goalMinutes={goalMinutes}
          currentStreak={currentStreak}
          daysThisWeek={daysThisWeek}
          onTilePress={(metric) => {
            if (metric === 'recovery' || metric === 'practice') {
              openCheckIn()
            }
          }}
        />

        {/* ── 3. Mind & Body Focus Mode Suites ────────────────── */}
        <MNCModeSelectorGrid onSelectMode={openModality} />

        {/* ── 4. Your Daily Ritual Sequence ───────────────────── */}
        <SanctumRitualFlowCard />

        {/* ── 5. Emergency Micro Resets ────────────────────────── */}
        <SectionHeader label="EMERGENCY MICRO-RESETS" sub="Instant 2-5 minute rapid recovery" />
        <HomeConceptQuickStrip phase={dayPhase} theme="dark" />
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07090E',
  },
})
