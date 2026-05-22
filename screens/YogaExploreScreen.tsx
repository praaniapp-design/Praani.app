import React, { useMemo, useState } from 'react'
import {
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { YogaSessionCard } from '../components/yoga/YogaSessionCard'
import {
  YOGA_COURSES,
  YOGA_COLLECTIONS,
  getExploreCourses,
  BODY_AREA_LABELS,
} from '../data/yoga-data'
import type { DifficultyLevel, YogaBodyArea } from '../data/yoga-types'
import YogaTheme from '../constants/YogaTheme'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaExplore'>
  route: RouteProp<MainStackParamList, 'YogaExplore'>
}

type FilterMode = 'all' | 'level' | 'body' | 'collection'

const LEVELS: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Expert']
const BODY_AREAS = Object.keys(BODY_AREA_LABELS) as YogaBodyArea[]

function parseInitialFilter(raw?: string): { mode: FilterMode; value: string } {
  if (!raw) return { mode: 'all', value: '' }
  if (raw.startsWith('collection:')) {
    return { mode: 'collection', value: raw.replace('collection:', '') }
  }
  if (raw.startsWith('level:')) {
    return { mode: 'level', value: raw.replace('level:', '') }
  }
  if (raw.startsWith('body:')) {
    return { mode: 'body', value: raw.replace('body:', '') }
  }
  return { mode: 'all', value: '' }
}

export const YogaExploreScreen: React.FC<Props> = ({ navigation, route }) => {
  const initial = parseInitialFilter(route.params?.initialFilter)
  const [query, setQuery] = useState('')
  const [filterMode, setFilterMode] = useState<FilterMode>(initial.mode)
  const [filterValue, setFilterValue] = useState(initial.value)

  const allCourses = useMemo(() => getExploreCourses(), [])

  const filtered = useMemo(() => {
    let list = allCourses
    const q = query.trim().toLowerCase()

    if (filterMode === 'level' && filterValue) {
      list = list.filter((c) => c.level === filterValue)
    } else if (filterMode === 'body' && filterValue) {
      list = list.filter((c) => c.body_areas?.includes(filterValue as YogaBodyArea))
    } else if (filterMode === 'collection' && filterValue) {
      list = list.filter((c) => c.collection_id === filterValue)
    }

    if (q.length >= 2) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.benefit_headline.toLowerCase().includes(q) ||
          (c.workplace_tag?.toLowerCase().includes(q) ?? false)
      )
    }

    return list
  }, [allCourses, query, filterMode, filterValue])

  const setFilter = (mode: FilterMode, value = '') => {
    setFilterMode(mode)
    setFilterValue(value)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Explore yoga</Text>
        <Text style={styles.sub}>{YOGA_COURSES.length} sessions</Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search by name or benefit…"
        placeholderTextColor={YogaTheme.textMuted}
        value={query}
        onChangeText={setQuery}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <TouchableOpacity
          onPress={() => setFilter('all')}
          style={[styles.chip, filterMode === 'all' && styles.chipActive]}
        >
          <Text style={[styles.chipText, filterMode === 'all' && styles.chipTextActive]}>All</Text>
        </TouchableOpacity>
        {LEVELS.map((level) => (
          <TouchableOpacity
            key={level}
            onPress={() => setFilter('level', level)}
            style={[
              styles.chip,
              filterMode === 'level' && filterValue === level && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                filterMode === 'level' && filterValue === level && styles.chipTextActive,
              ]}
            >
              {level}
            </Text>
          </TouchableOpacity>
        ))}
        {BODY_AREAS.map((area) => (
          <TouchableOpacity
            key={area}
            onPress={() => setFilter('body', area)}
            style={[
              styles.chip,
              filterMode === 'body' && filterValue === area && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                filterMode === 'body' && filterValue === area && styles.chipTextActive,
              ]}
              numberOfLines={1}
            >
              {BODY_AREA_LABELS[area]}
            </Text>
          </TouchableOpacity>
        ))}
        {YOGA_COLLECTIONS.map((col) => (
          <TouchableOpacity
            key={col.id}
            onPress={() => setFilter('collection', col.id)}
            style={[
              styles.chip,
              filterMode === 'collection' && filterValue === col.id && styles.chipActive,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                filterMode === 'collection' && filterValue === col.id && styles.chipTextActive,
              ]}
              numberOfLines={1}
            >
              {col.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>No sessions match — try another filter or search.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.gridCell}>
            <YogaSessionCard
              course={item}
              variant="grid"
              onPress={() => navigation.navigate('YogaCourseDetail', { courseId: item.id })}
            />
          </View>
        )}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: 8,
    paddingBottom: 8,
  },
  back: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: YogaTheme.text },
  sub: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 4 },
  search: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    fontSize: 16,
    color: YogaTheme.text,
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
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: YogaTheme.accentSoft,
    borderColor: YogaTheme.accent,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: YogaTheme.textSecondary },
  chipTextActive: { color: YogaTheme.accent },
  grid: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 32,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  gridCell: {
    width: '48%',
  },
  empty: {
    textAlign: 'center',
    color: YogaTheme.textMuted,
    padding: 24,
    fontSize: 15,
  },
})
