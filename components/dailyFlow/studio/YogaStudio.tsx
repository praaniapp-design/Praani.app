import React, { useMemo, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { STUDIO_CATEGORIES } from '../../../data/yoga-data'
import { YOGA_COURSES } from '../../../data/yoga-courses'
import type { DailyRoutineStep } from '../../../data/resetProtocols'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { FilterChipRail } from '../FilterChipRail'

type Props = {
  initialCourseId?: string
  onConfirm: (step: DailyRoutineStep) => void
}

const DURATION_BANDS = [
  { id: 'any', label: 'Any length' },
  { id: '10', label: '≤ 10 min' },
  { id: '15', label: '≤ 15 min' },
  { id: '20', label: '≤ 20 min' },
] as const

export function YogaStudio({ initialCourseId, onConfirm }: Props): React.ReactElement {
  const [categoryId, setCategoryId] = useState('all')
  const [band, setBand] = useState<string>('any')
  const [courseId, setCourseId] = useState(initialCourseId ?? '')

  const courses = useMemo(() => {
    const cat = STUDIO_CATEGORIES.find((c) => c.id === categoryId) ?? STUDIO_CATEGORIES[0]
    const ids = new Set(cat.courseIds)
    let list = YOGA_COURSES.filter((c) => ids.has(c.id))
    if (band !== 'any') {
      const max = Number(band)
      list = list.filter((c) => c.duration_minutes <= max)
    }
    return list
  }, [categoryId, band])

  return (
    <View style={styles.root}>
      <Text style={styles.section}>Focus</Text>
      <FilterChipRail
        chips={STUDIO_CATEGORIES.map((c) => ({ id: c.id, label: c.label }))}
        selectedId={categoryId}
        onSelect={setCategoryId}
      />

      <Text style={[styles.section, styles.sectionSpaced]}>Length</Text>
      <FilterChipRail
        chips={DURATION_BANDS.map((b) => ({ id: b.id, label: b.label }))}
        selectedId={band}
        onSelect={setBand}
      />

      <Text style={[styles.section, styles.sectionSpaced]}>Class</Text>
      <View style={styles.list}>
        {courses.map((c) => {
          const on = c.id === courseId
          return (
            <TouchableOpacity
              key={c.id}
              style={[styles.row, on && styles.rowOn]}
              onPress={() => setCourseId(c.id)}
            >
              <Text style={styles.rowTitle}>{c.name}</Text>
              <Text style={styles.rowMeta}>
                {c.level} · {c.duration_minutes} min
              </Text>
              {c.benefit_headline ? (
                <Text style={styles.rowBenefit} numberOfLines={2}>
                  {c.benefit_headline}
                </Text>
              ) : null}
            </TouchableOpacity>
          )
        })}
        {courses.length === 0 ? (
          <Text style={styles.empty}>No classes in this filter — try another focus.</Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={[styles.cta, !courseId && styles.ctaDisabled]}
        disabled={!courseId}
        onPress={() => {
          const course = YOGA_COURSES.find((c) => c.id === courseId)
          if (!course) {
            return
          }
          onConfirm({
            modality: 'yoga',
            courseId,
            label: course.name,
          })
        }}
      >
        <Text style={styles.ctaText}>Add yoga session</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flexGrow: 1 },
  section: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 8,
  },
  sectionSpaced: { marginTop: 18 },
  list: { gap: 8, marginTop: 4 },
  row: {
    backgroundColor: '#14231D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 14,
  },
  rowOn: {
    borderColor: HomeStudioTheme.leaf,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  rowMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    marginTop: 2,
  },
  rowBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
  },
  empty: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    paddingVertical: 12,
  },
  cta: {
    marginTop: 24,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.leaf,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#0B1411',
  },
})
