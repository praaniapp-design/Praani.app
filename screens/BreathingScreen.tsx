import React, { useMemo } from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BreatheBrowseRow } from '../components/breathing/BreatheBrowseRow'
import { BreatheGuidedVideosDoor } from '../components/breathing/BreatheGuidedVideosDoor'
import { BreatheHowItWorks } from '../components/breathing/BreatheHowItWorks'
import { BreatheHubHero } from '../components/breathing/BreatheHubHero'
import { BreatheProgramCard } from '../components/breathing/BreatheProgramCard'
import { BreatheQuickStartRow } from '../components/breathing/BreatheQuickStartRow'
import BreatheTheme from '../constants/BreatheTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import {
  getAllBreathPrograms,
  getAllTechniques,
  getQuickStartPresets,
} from '../data/breathingTechniques'
import type { BreathProgram, QuickStartPreset } from '../data/breathingTechniques'
import { useContentAccess } from '../hooks/useContentAccess'
import type { MainStackParamList } from '../types'
import { navigateToMain } from '../utils/navigateToMain'
import { Icon } from '../components/ui/Icon'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingScreen'>
}

export default function BreathingScreen({ navigation }: Props) {
  const { tryBreathingTechnique, canStartBreathing } = useContentAccess()
  const tabPad = useStudioHubTabBarPadding()

  const quickStarts = useMemo(() => getQuickStartPresets(), [])
  const programs = useMemo(() => getAllBreathPrograms(), [])
  const all = useMemo(() => getAllTechniques(), [])

  const openSession = (
    techniqueId: string,
    durationSec: number,
    program?: { programId: string; programStepIndex: number }
  ) => {
    if (!tryBreathingTechnique(techniqueId)) {
      return
    }
    navigation.navigate('BreathingSession', { techniqueId, durationSec, ...program })
  }

  const handleQuickStart = (preset: QuickStartPreset) => {
    openSession(preset.techniqueId, preset.durationSec)
  }

  const handleProgramStart = (program: BreathProgram) => {
    const first = program.steps[0]
    if (!first) {
      return
    }
    openSession(first.techniqueId, first.durationSec, {
      programId: program.id,
      programStepIndex: 0,
    })
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigateToMain(navigation)}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Back to home"
        >
          <Icon name="chevron-back" size={24} color={BreatheTheme.text} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Breathe</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, { paddingBottom: tabPad }, webMaxWidth()]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>Quick start</Text>
        <Text style={styles.sectionHint}>Tap to begin — eyes closed, phone in hand</Text>
        <BreatheQuickStartRow presets={quickStarts} onPressPreset={handleQuickStart} />

        <BreatheGuidedVideosDoor
          onPress={() =>
            navigation.navigate('GuidedVideoHome', { playlistId: 'breathe_calm_playlist' })
          }
        />

        <BreatheHubHero />

        <BreatheHowItWorks />

        {/* Curated multi-step programs */}
        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Breath programs</Text>
        <Text style={styles.sectionHint}>Guided multi-step sessions — just press play</Text>
        <FlatList
          horizontal
          data={programs}
          keyExtractor={(p) => p.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselPad}
          renderItem={({ item }) => (
            <BreatheProgramCard program={item} onPress={() => handleProgramStart(item)} />
          )}
        />

        {/* Full technique list — tap to open detail & start */}
        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Choose a technique</Text>
        <Text style={styles.sectionHint}>Tap any technique to see how it works and start</Text>
        <View style={styles.browseCard}>
          {all.map((t) => (
            <BreatheBrowseRow
              key={t.id}
              technique={t}
              locked={!canStartBreathing(t.id)}
              onPress={() => navigation.navigate('BreathingTechniqueDetail', { techniqueId: t.id })}
            />
          ))}
        </View>
      </ScrollView>
      <StudioHubTabBar />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BreatheTheme.appBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: BreatheTheme.spacing.md,
    paddingVertical: 6,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  topTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.4,
  },
  scroll: { paddingTop: 4 },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: HomeStudioTheme.leaf,
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  sectionHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionSpaced: { marginTop: 28 },
  carouselPad: { paddingHorizontal: 16, paddingBottom: 8 },
  browseCard: {
    marginHorizontal: 16,
    backgroundColor: BreatheTheme.cardBackground,
    borderRadius: BreatheTheme.radius.lg,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: BreatheTheme.borderLight,
    marginBottom: 16,
    ...BreatheTheme.shadows.card,
  },
})
