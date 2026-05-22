import React, { useMemo, useRef, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { useDispatch, useSelector } from 'react-redux'
import {
  YOGA_COURSES,
  LOCAL_PROGRAMS,
  MORNING_ROUTINE,
  BODY_AREA_LABELS,
  YOGA_QUICK_START_PRESETS,
  YOGA_TIME_BUCKETS,
  getCoursesForHubSection,
  getCoursesByBodyArea,
  getCoursesByTimeBucket,
  DAILY_EVENING_PICK,
} from '../data/yoga-data'
import type { YogaBodyArea, YogaTimeBucket } from '../data/yoga-data'
import { YogaMorningPlan } from '../components/yoga/YogaMorningPlan'
import { YogaSessionCarousel } from '../components/yoga/YogaSessionCarousel'
import { YogaShortcutChips } from '../components/yoga/YogaShortcutChips'
import type { YogaShortcutAction } from '../components/yoga/YogaShortcutChips'
import { YogaStreakBar } from '../components/yoga/YogaStreakBar'
import { YogaHubHero } from '../components/yoga/YogaHubHero'
import { YogaQuickStartRow } from '../components/yoga/YogaQuickStartRow'
import { YogaFilterChips } from '../components/yoga/YogaFilterChips'
import { YogaEveningCard } from '../components/yoga/YogaEveningCard'
import YogaTheme from '../constants/YogaTheme'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { practicedToday } from '../engine/dailySessionPicker'
import { startProgram } from '../redux/yogaSlice'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaHome'>
}

const BODY_AREA_SECTIONS: YogaBodyArea[] = [
  'neck_shoulders',
  'back_spine',
  'hips_lower_back',
  'wrists_arms',
  'full_body',
]

const BODY_CHIPS: { id: string; label: string; area?: YogaBodyArea }[] = [
  { id: 'all', label: 'All' },
  { id: 'neck_shoulders', label: 'Neck', area: 'neck_shoulders' },
  { id: 'back_spine', label: 'Back', area: 'back_spine' },
  { id: 'hips_lower_back', label: 'Hips', area: 'hips_lower_back' },
  { id: 'wrists_arms', label: 'Wrists', area: 'wrists_arms' },
  { id: 'full_body', label: 'Full body', area: 'full_body' },
]

const TIME_CHIPS = [
  { id: 'all', label: 'Any length' },
  ...YOGA_TIME_BUCKETS.map((b) => ({ id: b.id, label: b.label })),
]

export const YogaHomeScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch()
  const scrollRef = useRef<ScrollView>(null)
  const morningYRef = useRef(0)
  const [bodyChip, setBodyChip] = useState('all')
  const [timeChip, setTimeChip] = useState('all')

  const streak = useSelector((s: RootState) => s.yoga?.currentStreak ?? 0)
  const totalMinutes = useSelector((s: RootState) => s.yoga?.totalMinutesPracticed ?? 0)
  const lastPracticeDay = useSelector((s: RootState) => s.yoga?.lastPracticeDay ?? null)

  const doneToday = practicedToday(lastPracticeDay)

  const startHere = useMemo(() => getCoursesForHubSection('start_here'), [])
  const standingFlow = useMemo(() => getCoursesForHubSection('standing_flow'), [])
  const floorWork = useMemo(() => getCoursesForHubSection('floor_work'), [])
  const express = useMemo(() => getCoursesForHubSection('express'), [])

  const filteredBrowse = useMemo(() => {
    let list = YOGA_COURSES
    const bodyDef = BODY_CHIPS.find((c) => c.id === bodyChip)
    if (bodyDef?.area) {
      list = getCoursesByBodyArea(list, bodyDef.area)
    }
    if (timeChip !== 'all') {
      list = getCoursesByTimeBucket(list, timeChip as YogaTimeBucket)
    }
    return list
  }, [bodyChip, timeChip])

  const bodyAreaCourses = useMemo(() => {
    const map: Record<YogaBodyArea, ReturnType<typeof getCoursesForHubSection>> = {
      neck_shoulders: [],
      back_spine: [],
      hips_lower_back: [],
      wrists_arms: [],
      full_body: [],
    }
    for (const area of Object.keys(BODY_AREA_LABELS) as YogaBodyArea[]) {
      map[area] = getCoursesForHubSection(area)
    }
    return map
  }, [])

  const openCourse = (courseId: string) => {
    navigation.navigate('YogaCourseDetail', { courseId })
  }

  const startMorning = () => {
    navigation.navigate('GuidedSession', {
      courseId: MORNING_ROUTINE.steps[0].courseId,
      programId: 'morning',
      programStepIndex: 0,
    })
  }

  const handleShortcut = (action: YogaShortcutAction) => {
    switch (action) {
      case 'morning':
        scrollRef.current?.scrollTo({ y: morningYRef.current, animated: true })
        break
      case 'standing':
        navigation.navigate('YogaExplore', { initialFilter: 'collection:lunch-reset' })
        break
      case 'builder':
        navigation.navigate('YogaSessionBuilder')
        break
      case 'programs':
        scrollRef.current?.scrollToEnd({ animated: true })
        break
      case 'poses':
        navigation.navigate('PoseLibrary', { seniorShortlist: true })
        break
    }
  }

  const renderSection = (label: string, hint: string | undefined, courses: typeof startHere) =>
    courses.length > 0 ? (
      <>
        <Text style={styles.sectionLabel}>{label}</Text>
        {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
        <YogaSessionCarousel courses={courses} onPressCourse={(c) => openCourse(c.id)} />
      </>
    ) : null

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenScrollView ref={scrollRef}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <YogaHubHero />
        <YogaStreakBar streak={streak} totalMinutes={totalMinutes} doneToday={doneToday} />

        <Text style={styles.sectionLabel}>Quick start</Text>
        <YogaQuickStartRow
          presets={YOGA_QUICK_START_PRESETS}
          onPressPreset={(p) => openCourse(p.courseId)}
        />

        <Text style={styles.sectionLabel}>Shortcuts</Text>
        <YogaShortcutChips onAction={handleShortcut} />

        <View
          onLayout={(e) => {
            morningYRef.current = e.nativeEvent.layout.y
          }}
        >
          <YogaMorningPlan onStart={startMorning} />
        </View>

        <YogaEveningCard onStart={() => openCourse(DAILY_EVENING_PICK.courseId)} />

        {renderSection('Start here', 'Your first full mini-classes on the mat', startHere)}
        {renderSection(
          'Standing flow',
          'Warriors, folds, and balance — the heart of class',
          standingFlow
        )}
        {renderSection('Floor & cool-down', 'Hips, twists, and savasana', floorWork)}
        {renderSection('Quick sessions', 'Short standing or floor blocks', express)}

        <Text style={styles.sectionLabel}>Browse by focus</Text>
        <YogaFilterChips chips={BODY_CHIPS} selectedId={bodyChip} onSelect={setBodyChip} />
        <YogaFilterChips chips={TIME_CHIPS} selectedId={timeChip} onSelect={setTimeChip} />

        {bodyChip !== 'all' || timeChip !== 'all' ? (
          filteredBrowse.length > 0 ? (
            <YogaSessionCarousel
              courses={filteredBrowse.slice(0, 8)}
              onPressCourse={(c) => openCourse(c.id)}
            />
          ) : (
            <Text style={styles.emptyFilter}>No sessions match — try another filter.</Text>
          )
        ) : null}

        {BODY_AREA_SECTIONS.map((area) =>
          bodyAreaCourses[area].length > 0 ? (
            <React.Fragment key={area}>
              {renderSection(BODY_AREA_LABELS[area], undefined, bodyAreaCourses[area])}
            </React.Fragment>
          ) : null
        )}

        <TouchableOpacity
          style={styles.exploreCta}
          onPress={() => navigation.navigate('YogaExplore', {})}
          activeOpacity={0.85}
        >
          <Text style={styles.exploreCtaText}>Browse all {YOGA_COURSES.length} sessions</Text>
        </TouchableOpacity>

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Programs</Text>
        <Text style={styles.sectionHint}>Multi-day tracks for a daily habit</Text>
        <View style={styles.programRow}>
          {LOCAL_PROGRAMS.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.programCard}
              onPress={() => dispatch(startProgram(p.id))}
              activeOpacity={0.9}
            >
              <Text style={styles.programTitle}>{p.name}</Text>
              <Text style={styles.programSub}>{p.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScreenScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: 8,
    paddingBottom: 0,
  },
  backBtn: { marginBottom: 4 },
  backText: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600' },
  sectionLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
    marginTop: 8,
  },
  sectionHint: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginBottom: 12,
  },
  sectionSpaced: { marginTop: 16 },
  emptyFilter: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginBottom: 16,
  },
  exploreCta: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    borderWidth: 1.5,
    borderColor: YogaTheme.accent,
    alignItems: 'center',
  },
  exploreCtaText: {
    color: YogaTheme.accent,
    fontSize: 16,
    fontWeight: '700',
  },
  programRow: {
    flexDirection: 'row',
    paddingHorizontal: YogaTheme.spacing.lg,
    gap: 12,
    paddingBottom: 24,
  },
  programCard: {
    flex: 1,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.lg,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    padding: 14,
  },
  programTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: YogaTheme.text,
    marginBottom: 6,
  },
  programSub: {
    fontSize: 12,
    color: YogaTheme.textSecondary,
    lineHeight: 17,
  },
})
