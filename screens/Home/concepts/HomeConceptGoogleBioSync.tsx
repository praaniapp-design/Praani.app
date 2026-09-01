import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { GoogleAmbientHeader } from '../../../components/home/google/GoogleAmbientHeader'
import { GoogleBioJourneyCard } from '../../../components/home/google/GoogleBioJourneyCard'
import { GoogleBioMatrixCard } from '../../../components/home/google/GoogleBioMatrixCard'
import { GoogleGeminiPrescriptionCard } from '../../../components/home/google/GoogleGeminiPrescriptionCard'
import { GoogleGeminiSearchBar } from '../../../components/home/google/GoogleGeminiSearchBar'
import { GoogleModalityGrid } from '../../../components/home/google/GoogleModalityGrid'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { HomeFonts } from '../../../constants/HomeTypography'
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

export function HomeConceptGoogleBioSync({ navigation: _navigation }: Props): React.ReactElement {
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
      {/* ── Ambient Background Canvas ───────────────────────── */}
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]} pointerEvents="none">
        <HomeEveningBackdrop phase={dayPhase} />
      </Animated.View>

      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{ paddingTop: insets.top + 8, paddingBottom: 40 }}
        scrollY={scrollY}
      >
        {/* ── 1. Google Ambient Header (Greeting & Flame Streak) ── */}
        <GoogleAmbientHeader
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
        />

        {/* ── 2. Google Gemini Search Bar & Intent Filters ─────── */}
        <GoogleGeminiSearchBar
          onSelectIntent={(intent) => {
            if (intent === 'breath') {
              openModality('breathe')
            } else if (intent === 'stretch') {
              openModality('yoga')
            } else if (intent === 'sleep' || intent === 'focus') {
              openModality('meditate')
            }
          }}
        />

        {/* ── 3. Google Vital Matrix Card (Score, Ring & Mood Log) ─ */}
        <GoogleBioMatrixCard
          minutesToday={minutesToday}
          goalMinutes={goalMinutes}
          currentStreak={currentStreak}
          completedSessions={completedSessions}
          todayCheckin={todayCheckin}
          onOpenCheckIn={openCheckIn}
        />

        {/* ── 4. Gemini AI Recommended Reset Hero ─────────────── */}
        <GoogleGeminiPrescriptionCard
          prescription={prescription}
          onStart={() => startPrescription(prescription)}
        />

        {/* ── 5. Daily Bio-Journey Timeline Card ──────────────── */}
        <GoogleBioJourneyCard />

        {/* ── 6. Modality Hub (Breathe, Movement, Meditate) ──── */}
        <GoogleModalityGrid onSelectModality={openModality} />

        {/* ── 7. Instant Re-center Strip ───────────────────────── */}
        <SectionHeader label="INSTANT RE-CENTER" sub="Ready-to-go 2-5 min micro sessions" />
        <HomeConceptQuickStrip phase={dayPhase} theme="dark" />
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#090D16',
  },
})
