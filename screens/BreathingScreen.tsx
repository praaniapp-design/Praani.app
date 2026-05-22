import React, { useMemo, useState } from 'react'
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { BreatheBrowseRow } from '../components/breathing/BreatheBrowseRow'
import { BreatheHubHero } from '../components/breathing/BreatheHubHero'
import { BreatheGoalChips } from '../components/breathing/BreatheGoalChips'
import { BreatheHowItWorks } from '../components/breathing/BreatheHowItWorks'
import { BreatheMorningPlan } from '../components/breathing/BreatheMorningPlan'
import { BreatheQuickStartRow } from '../components/breathing/BreatheQuickStartRow'
import { BreatheTechniquePortraitCard } from '../components/breathing/BreatheTechniquePortraitCard'
import { HomeFonts } from '../constants/HomeTypography'
import YogaTheme from '../constants/YogaTheme'
import {
  BREATHE_GOAL_CHIPS,
  getAdvancedTechniques,
  getAllTechniques,
  getBeginnerTechniques,
  getQuickStartPresets,
  getTechniquesByGoalChip,
  MORNING_ROUTINE,
} from '../data/breathingTechniques'
import type { BreathingTechnique, QuickStartPreset } from '../data/breathingTechniques'
import { useBreatheFavorites } from '../hooks/useBreatheFavorites'
import { useContentAccess } from '../hooks/useContentAccess'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingScreen'>
}

export default function BreathingScreen({ navigation }: Props) {
  const { tryBreathingTechnique, canStartBreathing } = useContentAccess()
  const { favorites } = useBreatheFavorites()
  const [goalChip, setGoalChip] = useState('all')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const quickStarts = useMemo(() => getQuickStartPresets(), [])
  const beginners = useMemo(() => getBeginnerTechniques(), [])
  const advanced = useMemo(() => getAdvancedTechniques(), [])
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
    program?: { programId: 'morning'; programStepIndex: number }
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

  const handleMorningStart = () => {
    const first = MORNING_ROUTINE.steps[0]
    openSession(first.techniqueId, first.durationSec, {
      programId: 'morning',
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
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={YogaTheme.text} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Breathe</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BreatheHubHero />

        <BreatheQuickStartRow presets={quickStarts} onPressPreset={handleQuickStart} />
        <BreatheHowItWorks />

        <BreatheGoalChips chips={BREATHE_GOAL_CHIPS} selectedId={goalChip} onSelect={setGoalChip} />

        {goalChip !== 'all' ? (
          <>
            <Text style={styles.sectionLabel}>
              {BREATHE_GOAL_CHIPS.find((c) => c.id === goalChip)?.label ?? 'Filtered'}
            </Text>
            {renderPortraitCarousel(filtered)}
          </>
        ) : null}

        <BreatheMorningPlan onStart={handleMorningStart} />

        <Text style={styles.sectionLabel}>New to breathing?</Text>
        <Text style={styles.sectionHint}>Gentle techniques to start with</Text>
        {renderPortraitCarousel(beginners)}

        {favoriteTechniques.length > 0 ? (
          <>
            <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Favorites</Text>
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

        <TouchableOpacity
          style={styles.advancedHeader}
          onPress={() => setShowAdvanced((v) => !v)}
          activeOpacity={0.8}
        >
          <Text style={styles.sectionLabel}>Advanced</Text>
          <View style={styles.advancedToggle}>
            <Text style={styles.advancedCount}>{advanced.length} techniques</Text>
            <Ionicons
              name={showAdvanced ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#5C6B7E"
            />
          </View>
        </TouchableOpacity>
        {showAdvanced ? (
          <>
            <Text style={styles.sectionHint}>More technique — best with privacy or experience</Text>
            {renderPortraitCarousel(advanced)}
          </>
        ) : null}

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Browse all</Text>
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
  safe: { flex: 1, backgroundColor: '#FAFCFF' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  topTitle: { fontFamily: HomeFonts.bold, fontSize: 17, color: YogaTheme.text },
  scroll: { paddingBottom: 40, paddingTop: 8 },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: YogaTheme.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    marginBottom: 6,
    marginTop: 8,
  },
  sectionHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionSpaced: { marginTop: 16 },
  carouselPad: { paddingHorizontal: 16, paddingBottom: 8 },
  advancedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 16,
    marginTop: 8,
  },
  advancedToggle: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  advancedCount: { fontFamily: HomeFonts.medium, fontSize: 13, color: YogaTheme.textSecondary },
  browseCard: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(21, 34, 56, 0.06)',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#152238',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 16px rgba(21, 34, 56, 0.06)' },
      default: {},
    }),
  },
})
