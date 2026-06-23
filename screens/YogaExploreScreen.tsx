import React, { useCallback, useMemo, useState } from 'react'
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { YogaSessionGridCard } from '../components/yoga/YogaSessionGridCard'
import { YogaSegmentedControl } from '../components/yoga/YogaSegmentedControl'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { YOGA_COURSES, getExploreCourses, getEditorialCollection } from '../data/yoga-data'
import type { DifficultyLevel, YogaCourse } from '../data/yoga-types'
import YogaTheme from '../constants/YogaTheme'
import { GRID_MAX_WIDTH, useResponsive } from '../constants/responsive'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaExplore'>
  route: RouteProp<MainStackParamList, 'YogaExplore'>
}

type FilterTab = 'goal' | 'duration' | 'level'

const GOAL_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'morning-energy', label: 'Morning' },
  { id: 'midday-reset', label: 'Midday' },
  { id: 'hips-lower-back', label: 'Hips & back' },
  { id: 'de-stress-breath', label: 'De-stress' },
  { id: 'evening-wind-down', label: 'Evening' },
]

const DURATION_OPTIONS = [
  { id: 'all', label: 'Any' },
  { id: 'under10', label: 'Under 10' },
  { id: '10-15', label: '10–15' },
  { id: '15plus', label: '15+' },
]

const LEVEL_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'Beginner', label: 'Beginner' },
  { id: 'Intermediate', label: 'Intermediate' },
]

function parseInitialGoal(raw?: string): string {
  if (!raw) {
    return 'all'
  }
  if (raw.startsWith('editorial:')) {
    return raw.replace('editorial:', '')
  }
  if (raw.startsWith('collection:')) {
    const legacy = raw.replace('collection:', '')
    const map: Record<string, string> = {
      'energy-boost': 'morning-energy',
      'lunch-reset': 'midday-reset',
      'hip-lower-back': 'hips-lower-back',
      'pre-meeting-calm': 'de-stress-breath',
      'post-meeting-decompress': 'de-stress-breath',
      'sleep-wind-down': 'evening-wind-down',
    }
    return map[legacy] ?? 'all'
  }
  return 'all'
}

export const YogaExploreScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets()
  const { gridColumns } = useResponsive()
  const initialGoal = parseInitialGoal(route.params?.initialFilter)
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<FilterTab>('goal')
  const [goalId, setGoalId] = useState(initialGoal)
  const [durationId, setDurationId] = useState('all')
  const [levelId, setLevelId] = useState('all')

  const allCourses = useMemo(() => getExploreCourses(), [])

  const filtered = useMemo(() => {
    let list = allCourses

    if (goalId !== 'all') {
      const col = getEditorialCollection(goalId)
      if (col) {
        const ids = new Set(col.courseIds)
        list = list.filter((c) => ids.has(c.id))
      }
    }

    if (durationId === 'under10') {
      list = list.filter((c) => c.duration_minutes <= 10)
    } else if (durationId === '10-15') {
      list = list.filter((c) => c.duration_minutes > 10 && c.duration_minutes <= 15)
    } else if (durationId === '15plus') {
      list = list.filter((c) => c.duration_minutes > 15)
    }

    if (levelId !== 'all') {
      list = list.filter((c) => c.level === (levelId as DifficultyLevel))
    }

    const q = query.trim().toLowerCase()
    if (q.length >= 2) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.benefit_headline.toLowerCase().includes(q) ||
          (c.workplace_tag?.toLowerCase().includes(q) ?? false)
      )
    }

    return list
  }, [allCourses, query, goalId, durationId, levelId])

  const segmentOptions =
    activeTab === 'goal'
      ? GOAL_OPTIONS
      : activeTab === 'duration'
      ? DURATION_OPTIONS
      : LEVEL_OPTIONS

  const selectedSegmentId =
    activeTab === 'goal' ? goalId : activeTab === 'duration' ? durationId : levelId

  const onSegmentSelect = useCallback(
    (id: string) => {
      if (activeTab === 'goal') {
        setGoalId(id)
      } else if (activeTab === 'duration') {
        setDurationId(id)
      } else {
        setLevelId(id)
      }
    },
    [activeTab]
  )

  const ListHeader = useCallback(
    () => (
      <View style={styles.listHeader}>
        <View style={styles.header}>
          <HeaderBackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerText}>
            <Text style={styles.title}>All sessions</Text>
            <Text style={styles.sub}>
              {filtered.length} of {YOGA_COURSES.length}
            </Text>
          </View>
        </View>

        <TextInput
          style={styles.search}
          placeholder="Search by name or benefit…"
          placeholderTextColor={YogaTheme.textMuted}
          value={query}
          onChangeText={setQuery}
        />

        <View style={styles.tabRow}>
          {(['goal', 'duration', 'level'] as FilterTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'goal' ? 'Goal' : tab === 'duration' ? 'Duration' : 'Level'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <YogaSegmentedControl
          options={segmentOptions}
          selectedId={selectedSegmentId}
          onSelect={onSegmentSelect}
        />
      </View>
    ),
    [
      activeTab,
      filtered.length,
      navigation,
      onSegmentSelect,
      query,
      segmentOptions,
      selectedSegmentId,
    ]
  )

  const renderItem = useCallback(
    ({ item }: { item: YogaCourse }) => (
      <View style={[styles.gridCell, gridColumns === 3 && styles.gridCellThreeUp]}>
        <YogaSessionGridCard
          course={item}
          onPress={() => navigation.navigate('YogaCourseDetail', { courseId: item.id })}
        />
      </View>
    ),
    [navigation, gridColumns]
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {Platform.OS === 'web' ? (
        <ScreenScrollView
          maxContentWidth={GRID_MAX_WIDTH}
          contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 80 }]}
        >
          <ListHeader />
          {filtered.length === 0 ? (
            <Text style={styles.empty}>No sessions match — try another filter.</Text>
          ) : (
            <View style={styles.webGrid}>
              {filtered.map((item) => (
                <View
                  key={item.id}
                  style={[styles.webGridItem, gridColumns === 3 && styles.webGridItemThreeUp]}
                >
                  <YogaSessionGridCard
                    course={item}
                    onPress={() => navigation.navigate('YogaCourseDetail', { courseId: item.id })}
                  />
                </View>
              ))}
            </View>
          )}
          <TouchableOpacity
            style={styles.customBtn}
            onPress={() => navigation.navigate('YogaSessionBuilder')}
            activeOpacity={0.88}
          >
            <Text style={styles.customBtnText}>Build a custom session</Text>
          </TouchableOpacity>
        </ScreenScrollView>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={filtered}
          key={`explore-${activeTab}-${gridColumns}`}
          keyExtractor={(item) => item.id}
          numColumns={gridColumns}
          ListHeaderComponent={ListHeader}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 80 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.empty}>No sessions match — try another filter.</Text>
          }
          ListFooterComponent={
            <TouchableOpacity
              style={styles.customBtn}
              onPress={() => navigation.navigate('YogaSessionBuilder')}
              activeOpacity={0.88}
            >
              <Text style={styles.customBtnText}>Build a custom session</Text>
            </TouchableOpacity>
          }
          renderItem={renderItem}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.appBackground },
  listHeader: {
    backgroundColor: YogaTheme.appBackground,
    paddingBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: YogaTheme.spacing.md,
    paddingTop: 4,
    paddingBottom: 8,
  },
  headerText: { flex: 1, marginLeft: 4 },
  title: { fontSize: 24, fontWeight: '700', color: YogaTheme.textPrimary },
  sub: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 2 },
  search: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    fontSize: 16,
    color: YogaTheme.textPrimary,
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 10,
    backgroundColor: YogaTheme.surfaceMuted,
    borderRadius: YogaTheme.radius.md,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: YogaTheme.radius.sm,
  },
  tabActive: { backgroundColor: YogaTheme.cardBackground },
  tabText: { fontSize: 13, fontWeight: '600', color: YogaTheme.textMuted },
  tabTextActive: { color: YogaTheme.textPrimary },
  grid: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: 4,
  },
  webGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  webGridItem: {
    width: '48.5%',
  },
  webGridItemThreeUp: {
    width: '31.8%',
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  gridCell: {
    flex: 1,
    maxWidth: '48%',
    minWidth: 0,
  },
  gridCellThreeUp: {
    maxWidth: '31.8%',
  },
  empty: {
    textAlign: 'center',
    color: YogaTheme.textMuted,
    padding: 24,
    fontSize: 15,
  },
  customBtn: {
    marginTop: 8,
    marginBottom: 16,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    borderWidth: 1.5,
    borderColor: YogaTheme.accent,
    alignItems: 'center',
  },
  customBtnText: { color: YogaTheme.accent, fontSize: 15, fontWeight: '700' },
})
