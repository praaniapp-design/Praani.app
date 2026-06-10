import React, { useMemo, useState } from 'react'
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BreatheBrowseRow } from '../components/breathing/BreatheBrowseRow'
import { BreatheHowItWorks } from '../components/breathing/BreatheHowItWorks'
import { BreatheHubHero } from '../components/breathing/BreatheHubHero'
import { BreatheGoalChips } from '../components/breathing/BreatheGoalChips'
import { BreatheProgramCard } from '../components/breathing/BreatheProgramCard'
import { BreatheQuickStartRow } from '../components/breathing/BreatheQuickStartRow'
import { BreatheTechniquePortraitCard } from '../components/breathing/BreatheTechniquePortraitCard'
import BreatheTheme from '../constants/BreatheTheme'
import { HomeFonts } from '../constants/HomeTypography'
import {
  BREATHE_GOAL_CHIPS,
  getAllBreathPrograms,
  getAllTechniques,
  getHubAdvancedTechniques,
  getHubIntermediateTechniques,
  getQuickStartPresets,
  getStartHereTechniques,
  getTechniquesByGoalChip,
} from '../data/breathingTechniques'
import type {
  BreathProgram,
  BreathingTechnique,
  QuickStartPreset,
} from '../data/breathingTechniques'
import { useBreatheFavorites } from '../hooks/useBreatheFavorites'
import { useContentAccess } from '../hooks/useContentAccess'
import type { MainStackParamList } from '../types'
import { Icon } from '../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingScreen'>
}

export default function BreathingScreen({ navigation }: Props) {
  const { tryBreathingTechnique, canStartBreathing } = useContentAccess()
  const { favorites } = useBreatheFavorites()
  const [goalChip, setGoalChip] = useState('all')

  const quickStarts = useMemo(() => getQuickStartPresets(), [])
  const startHere = useMemo(() => getStartHereTechniques(), [])
  const intermediate = useMemo(() => getHubIntermediateTechniques(), [])
  const advanced = useMemo(() => getHubAdvancedTechniques(), [])
  const programs = useMemo(() => getAllBreathPrograms(), [])
  const filtered = useMemo(() => getTechniquesByGoalChip(goalChip), [goalChip])
  const all = useMemo(() => getAllTechniques(), [])

  const favoriteTechniques = useMemo(() => {
    return favorites
      .map((f) => all.find((t) => t.id === f.id))
      .filter((t): t is BreathingTechnique => t != null)
  }, [favorites, all])

  const openDetail = (technique: BreathingTechnique) => {
    navigation.navigate('BreathingTechniqueDetail', { techniqueId: technique.id })
  }

  const openSession = (
    techniqueId: string,
    durationSec: number,
    program?: { programId: string; programStepIndex: number }
  ) => {
    if (!tryBreathingTechnique(techniqueId)) return
    navigation.navigate('BreathingSession', {
      techniqueId,
      durationSec,
      ...program,
    })
  }

  const handleQuickStart = (preset: QuickStartPreset) => {
    openSession(preset.techniqueId, preset.durationSec)
  }

  const handleProgramStart = (program: BreathProgram) => {
    const first = program.steps[0]
    if (!first) return
    openSession(first.techniqueId, first.durationSec, {
      programId: program.id,
      programStepIndex: 0,
    })
  }

  const renderPortraitCarousel = (techniques: BreathingTechnique[]) => (
    <FlatList
      horizontal
      data={techniques}
      keyExtractor={(t) => t.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.carouselPad}
      renderItem={({ item }) => (
        <BreatheTechniquePortraitCard
          technique={item}
          locked={!canStartBreathing(item.id)}
          onPress={() => openDetail(item)}
        />
      )}
    />
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Icon name="chevron-back" size={24} color={BreatheTheme.text} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Breathe</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BreatheHubHero />

        <BreatheHowItWorks />

        <BreatheQuickStartRow presets={quickStarts} onPressPreset={handleQuickStart} />

        <BreatheGoalChips chips={BREATHE_GOAL_CHIPS} selectedId={goalChip} onSelect={setGoalChip} />

        {goalChip !== 'all' ? (
          <>
            <Text style={styles.sectionLabel}>
              {BREATHE_GOAL_CHIPS.find((c) => c.id === goalChip)?.label ?? 'Filtered'}
            </Text>
            {renderPortraitCarousel(filtered)}
          </>
        ) : null}

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Breath programs</Text>
        <Text style={styles.sectionHint}>Curated multi-technique paths</Text>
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

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Start here</Text>
        <Text style={styles.sectionHint}>Gentle techniques to build your practice</Text>
        {renderPortraitCarousel(startHere)}

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Intermediate</Text>
        <Text style={styles.sectionHint}>Deeper rhythms when you are ready</Text>
        {renderPortraitCarousel(intermediate)}

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Advanced practice</Text>
        <Text style={styles.sectionHint}>
          For experienced practitioners — use safety notes on each technique
        </Text>
        {renderPortraitCarousel(advanced)}

        {favoriteTechniques.length > 0 ? (
          <>
            <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Saved</Text>
            <FlatList
              horizontal
              data={favoriteTechniques}
              keyExtractor={(t) => t.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselPad}
              renderItem={({ item }) => (
                <BreatheTechniquePortraitCard
                  technique={item}
                  locked={!canStartBreathing(item.id)}
                  onPress={() => openDetail(item)}
                />
              )}
            />
          </>
        ) : null}

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>All techniques</Text>
        <View style={styles.browseCard}>
          {all.map((t) => (
            <BreatheBrowseRow
              key={t.id}
              technique={t}
              locked={!canStartBreathing(t.id)}
              onPress={() => openDetail(t)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BreatheTheme.appBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  topTitle: { fontFamily: HomeFonts.bold, fontSize: 17, color: BreatheTheme.text },
  scroll: { paddingBottom: 40, paddingTop: 8 },
  sectionLabel: {
    ...BreatheTheme.typography.sectionLabel,
    fontFamily: HomeFonts.bold,
    color: BreatheTheme.textMuted,
    paddingHorizontal: 16,
    marginBottom: 6,
    marginTop: 8,
  },
  sectionHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheTheme.textSecondary,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionSpaced: { marginTop: 16 },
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
