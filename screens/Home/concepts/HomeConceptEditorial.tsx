import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import React, { useMemo } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { HomeConceptModalityTile } from '../../../components/home/concepts/HomeConceptModalityTile'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HOME_MODALITIES } from '../../../components/home/concepts/homeConceptData'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { HomeEveningHeader } from '../../../components/home/HomeEveningHeader'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import { useAppSelector } from '../../../hooks/useAppSelector'
import type { HomeParamList, MainStackParamList } from '../../../types'
import { Icon } from '../../../components/ui/Icon'
import { HomeJourneyCard } from '../../../components/home/HomeJourneyCard'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/**
 * Section header with an explanatory subtitle.
 */
function SectionHeader({ label, sub }: { label: string; sub: string }) {
  return (
    <View style={sh.wrap}>
      <Text style={sh.label}>{label}</Text>
      <Text style={sh.sub}>{sub}</Text>
    </View>
  )
}

const sh = StyleSheet.create({
  wrap: { marginTop: 28, marginBottom: 14 },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: HomeStudioTheme.leaf,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 4,
    lineHeight: 18,
  },
})

/** Main Home tab — Editorial concept (magazine layout) */
export default function HomeConceptEditorial({
  navigation: _navigation,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const dispatch = useAppDispatch()
  const { displayName } = useEntitlements()
  const { openModality } = useHomeConceptNav()
  const rootNavigation = useNavigation()
  const { dayPhase, currentStreak, minutesToday } = useHomeConceptState()
  const scrollY = useSharedValue(0)

  const breathe = HOME_MODALITIES.find((m) => m.id === 'breathe')!
  const yoga = HOME_MODALITIES.find((m) => m.id === 'yoga')!
  const meditate = HOME_MODALITIES.find((m) => m.id === 'meditate')!

  // Backdrop drifts upward at 30% of scroll speed — subtle 3D parallax
  const backdropStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scrollY.value * -0.3 }],
  }))

  return (
    <View style={styles.root}>
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]} pointerEvents="none">
        <HomeEveningBackdrop phase={dayPhase} />
      </Animated.View>

      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{ paddingTop: insets.top + 8 }}
        scrollY={scrollY}
      >
        {/* ── 1. Greeting ──────────────────────────────────────────── */}
        <HomeEveningHeader
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
        />

        {/* ── 2. Daily Journey — the user's saved practice sequence ── */}
        <HomeJourneyCard />

        {/* ── 3. Practice discovery ─────────────────────────────────── */}
        <SectionHeader label="YOUR PRACTICES" sub="Three disciplines · pick any one, any time" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.practicesScroll}
          contentContainerStyle={styles.practicesContent}
        >
          {[breathe, yoga, meditate].map((modality, i) => (
            <View key={modality.id} style={styles.practiceCard}>
              <HomeConceptModalityTile
                modality={modality}
                variant="portrait"
                delay={i * 70}
                dark
                onPress={() => openModality(modality.id)}
              />
            </View>
          ))}
          <View style={styles.practicesEnd} />
        </ScrollView>

        {/* ── 4. Quick start ─────────────────────────────────────────── */}
        <SectionHeader label="START INSTANTLY" sub="Ready-to-go sessions · no setup needed" />
        <HomeConceptQuickStrip phase={dayPhase} theme="dark" />
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0B14' },

  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    marginBottom: 4,
  },
  moodBadgeText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    letterSpacing: 0.2,
  },

  practicesScroll: { marginHorizontal: -20, marginBottom: 4 },
  practicesContent: { paddingHorizontal: 20, gap: 12 },
  practiceCard: { width: 168 },
  practicesEnd: { width: 8 },
})
