import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SanctumDailyAnchorCard } from '../../../components/home/sanctum/SanctumDailyAnchorCard'
import { SanctumHeader } from '../../../components/home/sanctum/SanctumHeader'
import { SanctumModalityHub } from '../../../components/home/sanctum/SanctumModalityHub'
import { SanctumRitualFlowCard } from '../../../components/home/sanctum/SanctumRitualFlowCard'
import { SanctumVitalDashboard } from '../../../components/home/sanctum/SanctumVitalDashboard'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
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
    color: HomeStudioTheme.leaf,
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

export function HomeConceptSanctum({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const dispatch = useAppDispatch()
  const { displayName } = useEntitlements()
  const { openModality, startPrescription, openCheckIn } = useHomeConceptNav()
  const {
    dayPhase,
    currentStreak,
    minutesToday,
    goalMinutes,
    completedSessions,
    todayCheckin,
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
        contentStyle={{ paddingTop: insets.top + 8, paddingBottom: 40 }}
        scrollY={scrollY}
      >
        {/* ── 1. Circadian Header (Greeting & Streak) ──────────── */}
        <SanctumHeader
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
        />

        {/* ── 2. Vitality Balance Meter & Mood Logger ─────────── */}
        <SanctumVitalDashboard
          minutesToday={minutesToday}
          goalMinutes={goalMinutes}
          currentStreak={currentStreak}
          completedSessions={completedSessions}
          todayCheckin={todayCheckin}
          onOpenCheckIn={openCheckIn}
        />

        {/* ── 3. Daily Anchor Recommendation Practice ─────────── */}
        <SanctumDailyAnchorCard
          prescription={prescription}
          onStart={() => startPrescription(prescription)}
        />

        {/* ── 4. Your Daily Ritual Sequence Card ──────────────── */}
        <SanctumRitualFlowCard />

        {/* ── 5. Studio Disciplines (Breathe, Movement, Meditate) ── */}
        <SanctumModalityHub onSelectModality={openModality} />

        {/* ── 6. Instant Micro-Resets ─────────────────────────── */}
        <SectionHeader label="INSTANT MICRO-RESETS" sub="Ready-to-go 2-5 minute sessions" />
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
