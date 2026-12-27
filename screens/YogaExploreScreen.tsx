import React, { useCallback, useMemo, useState } from 'react'
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  ScrollView,
} from 'react-native'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { YogaSessionGridCard } from '../components/yoga/YogaSessionGridCard'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { STUDIO_CATEGORIES, STUDIO_SESSION_IDS, getExploreCourses } from '../data/yoga-data'
import type { YogaCourse } from '../data/yoga-types'
import YogaTheme from '../constants/YogaTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { GRID_MAX_WIDTH, useResponsive } from '../constants/responsive'
import type { MainStackParamList } from '../types'
import { useContentAccess } from '../hooks/useContentAccess'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaExplore'>
  route: RouteProp<MainStackParamList, 'YogaExplore'>
}

function parseInitialCategory(raw?: string): string {
  if (!raw) {
    return 'all'
  }
  if (raw.startsWith('editorial:')) {
    const legacy = raw.replace('editorial:', '')
    const map: Record<string, string> = {
      'start-here': 'morning',
      'morning-energy': 'morning',
      'short-sessions': 'all',
      'hips-lower-back': 'hips',
      'de-stress-breath': 'calm',
      'evening-wind-down': 'evening',
    }
    return map[legacy] ?? 'all'
  }
  if (raw.startsWith('collection:')) {
    const legacy = raw.replace('collection:', '')
    const map: Record<string, string> = {
      'energy-boost': 'morning',
      'lunch-reset': 'standing',
      'hip-lower-back': 'hips',
      'pre-meeting-calm': 'calm',
      'post-meeting-decompress': 'calm',
      'sleep-wind-down': 'evening',
      'strength-posture': 'strength',
    }
    return map[legacy] ?? 'all'
  }
  if (STUDIO_CATEGORIES.some((c) => c.id === raw)) {
    return raw
  }
  return 'all'
}

export const YogaExploreScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets()
  const { gridColumns } = useResponsive()
  const { canStartYogaCourse } = useContentAccess()
  const [categoryId, setCategoryId] = useState(parseInitialCategory(route.params?.initialFilter))
  const [query, setQuery] = useState('')

  const allCourses = useMemo(() => getExploreCourses(), [])

  const filtered = useMemo(() => {
    let list = allCourses

    if (categoryId !== 'all') {
      const cat = STUDIO_CATEGORIES.find((c) => c.id === categoryId)
      if (cat) {
        const ids = new Set(cat.courseIds)
        list = list.filter((c) => ids.has(c.id))
      }
    }

    const q = query.trim().toLowerCase()
    if (q.length >= 2) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.benefit_headline.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q)
      )
    }

    return list
  }, [allCourses, query, categoryId])

  // An element, not a component: a new component type per keystroke would remount the search field.
  const listHeader = useMemo(
    () => (
      <View style={styles.listHeader}>
        <View style={styles.header}>
          <HeaderBackButton onPress={() => navigation.navigate('YogaHome')} />
          <View style={styles.headerText}>
            <Text style={styles.title}>Classes</Text>
            <Text style={styles.sub}>
              {filtered.length === STUDIO_SESSION_IDS.length
                ? `${STUDIO_SESSION_IDS.length} voice-guided classes`
                : `Showing ${filtered.length} of ${STUDIO_SESSION_IDS.length}`}
            </Text>
          </View>
        </View>

        <TextInput
          style={styles.search}
          placeholder="Search classes…"
          accessibilityLabel="Search classes"
          placeholderTextColor={YogaTheme.textMuted}
          value={query}
          onChangeText={setQuery}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {STUDIO_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.chip, categoryId === cat.id && styles.chipActive]}
              onPress={() => setCategoryId(cat.id)}
              activeOpacity={0.85}
            >
              <Text style={[styles.chipText, categoryId === cat.id && styles.chipTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    ),
    [categoryId, filtered.length, navigation, query]
  )

  const renderItem = useCallback(
    ({ item }: { item: YogaCourse }) => (
      <View style={[styles.gridCell, gridColumns === 3 && styles.gridCellThreeUp]}>
        <YogaSessionGridCard
          course={item}
          locked={!canStartYogaCourse(item.id)}
          onPress={() => navigation.navigate('YogaCourseDetail', { courseId: item.id })}
        />
      </View>
    ),
    [navigation, gridColumns, canStartYogaCourse]
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {Platform.OS === 'web' ? (
        <ScreenScrollView
          maxContentWidth={GRID_MAX_WIDTH}
          contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 32 }]}
        >
          {listHeader}
          {filtered.length === 0 ? (
            <Text style={styles.empty}>No classes match — try another filter.</Text>
          ) : (
            <View style={styles.webGrid}>
              {filtered.map((item) => (
                <View
                  key={item.id}
                  style={[styles.webGridItem, gridColumns === 3 && styles.webGridItemThreeUp]}
                >
                  <YogaSessionGridCard
                    course={item}
                    locked={!canStartYogaCourse(item.id)}
                    onPress={() => navigation.navigate('YogaCourseDetail', { courseId: item.id })}
                  />
                </View>
              ))}
            </View>
          )}
        </ScreenScrollView>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={filtered}
          key={`explore-${categoryId}-${gridColumns}`}
          keyExtractor={(item) => item.id}
          numColumns={gridColumns}
          ListHeaderComponent={listHeader}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 32 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.empty}>No classes match — try another filter.</Text>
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
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: YogaTheme.spacing.md,
    paddingTop: 4,
    paddingBottom: 8,
  },
  headerText: { flex: 1, marginLeft: 4 },
  title: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 26,
    color: '#10271E',
    letterSpacing: -0.4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginTop: 2,
  },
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
  chipRow: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surfaceMuted,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  chipActive: {
    backgroundColor: YogaTheme.accentLight,
    borderColor: YogaTheme.accent,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: YogaTheme.textMuted,
  },
  chipTextActive: { color: YogaTheme.accent },
  grid: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: 4,
  },
  webGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 20,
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
})
