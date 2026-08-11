import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BrightDailyHeroView } from '../../../components/home/bright/BrightDailyHeroView'
import { BrightHeaderView } from '../../../components/home/bright/BrightHeaderView'
import { BrightStudioGrid } from '../../../components/home/bright/BrightStudioGrid'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HomeFonts } from '../../../constants/HomeTypography'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList } from '../../../types'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

export function HomeConceptBrightSanctuary({
  navigation: _navigation,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const { displayName } = useEntitlements()
  const { openModality, startPrescription, openCheckIn } = useHomeConceptNav()
  const {
    dayPhase,
    currentStreak,
    prescription,
  } = useHomeConceptState()

  const scrollY = useSharedValue(0)

  return (
    <View style={styles.root}>
      <HomeConceptShell
        backgroundColor="#FBF9F5"
        contentStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 120, // Guarantee 100% tab bar clearance!
        }}
        scrollY={scrollY}
      >
        {/* ── 1. Bright Morning Header ─────────────────────────── */}
        <BrightHeaderView
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
          onCheckInPress={openCheckIn}
        />

        {/* ── 2. Today's Featured Practice Hero ────────────────── */}
        <BrightDailyHeroView
          prescription={prescription}
          onStart={() => startPrescription(prescription)}
        />

        {/* ── 3. Practice Studios (Yoga, Breathe, Meditate) ───── */}
        <BrightStudioGrid onSelectModality={openModality} />

        {/* ── 4. Instant Quick Resets ───────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>QUICK RESETS</Text>
        </View>
        <HomeConceptQuickStrip phase={dayPhase} theme="light" />
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FBF9F5',
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: '#6B7280',
  },
})
