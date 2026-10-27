import React, { useMemo, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import YogaTheme from '../../constants/YogaTheme'
import { getYogaCourseById, STUDIO_CATEGORIES } from '../../data/yoga-data'
import type { YogaCourse } from '../../data/yoga-types'
import { YogaFilterChips } from './YogaFilterChips'
import { YogaSessionCarousel } from './YogaSessionCarousel'

type Props = {
  onPressCourse: (course: YogaCourse) => void
}

function defaultCategoryId(): string {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 11) {
    return 'morning'
  }
  if (hour >= 11 && hour < 17) {
    return 'standing'
  }
  if (hour >= 17 && hour < 21) {
    return 'evening'
  }
  return 'calm'
}

/** Studio library on Yoga home — category chips + one horizontal class rail. */
export const YogaStudioBrowse: React.FC<Props> = ({ onPressCourse }) => {
  const [categoryId, setCategoryId] = useState(defaultCategoryId)

  const chips = useMemo(() => STUDIO_CATEGORIES.map((c) => ({ id: c.id, label: c.label })), [])

  const courses = useMemo(() => {
    const cat = STUDIO_CATEGORIES.find((c) => c.id === categoryId) ?? STUDIO_CATEGORIES[0]
    return cat.courseIds
      .map((id) => getYogaCourseById(id))
      .filter((c): c is YogaCourse => c != null)
  }, [categoryId])

  const activeLabel = STUDIO_CATEGORIES.find((c) => c.id === categoryId)?.label ?? 'Classes'

  return (
    <View style={styles.root}>
      <Text style={styles.sectionLabel}>Classes</Text>
      <Text style={styles.sectionHint}>Pick a style — scroll to find your class</Text>

      <YogaFilterChips chips={chips} selectedId={categoryId} onSelect={setCategoryId} />

      <Text style={styles.railLabel}>
        {activeLabel}
        {courses.length > 0 ? ` · ${courses.length}` : ''}
      </Text>

      <YogaSessionCarousel key={categoryId} courses={courses} onPressCourse={onPressCourse} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    marginTop: 8,
    marginBottom: 28,
  },
  sectionLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: HomeStudioTheme.leaf,
    marginBottom: 4,
    marginTop: 16,
  },
  sectionHint: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  railLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    letterSpacing: 0.4,
    marginBottom: 10,
  },
})
