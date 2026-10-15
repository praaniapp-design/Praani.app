import React, { useMemo } from 'react'
import { FlatList, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { useDispatch, useSelector } from 'react-redux'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { getProgramById, nextUnlockedProgramDay, resolveProgramCourse } from '../data/yoga-data'
import YogaTheme from '../constants/YogaTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../constants/HomeTypography'
import type { MainStackParamList } from '../types'
import type { RootState } from '../redux/store'
import type { LocalProgramDay } from '../data/yoga/local-programs'
import { startProgram } from '../redux/yogaSlice'
import { Icon } from '../components/ui/Icon'
import { requireYogaCourse } from '../services/billing/requireMembershipAccess'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  route: RouteProp<MainStackParamList, 'YogaJourneyDetail'>
  navigation: StackNavigationProp<MainStackParamList, 'YogaJourneyDetail'>
}

export const YogaJourneyDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const programId = route.params?.programId
  const dispatch = useDispatch()
  const insets = useSafeAreaInsets()
  const program = programId ? getProgramById(programId) : undefined
  const activeProgram = useSelector((s: RootState) => s.yoga?.activeProgram ?? null)

  const isEnrolled = activeProgram?.id === programId
  const completedDays = isEnrolled ? activeProgram.completedDays : []
  const nextDay = program ? nextUnlockedProgramDay(program, completedDays) : 1
  const progressPct = program ? Math.round((completedDays.length / program.totalDays) * 100) : 0

  const listHeader = useMemo(() => {
    if (!program) {
      return null
    }
    return (
      <View style={styles.hero}>
        <Text style={styles.title}>{program.name}</Text>
        <Text style={styles.description}>{program.description}</Text>
        <View style={styles.progressRing}>
          <Text style={styles.progressPct}>{progressPct}%</Text>
          <Text style={styles.progressLabel}>
            {completedDays.length} of {program.totalDays} days
          </Text>
        </View>
        {!isEnrolled ? (
          <TouchableOpacity
            style={styles.enrollBtn}
            onPress={() => {
              if (!programId) {
                return
              }
              dispatch(startProgram(programId))
            }}
            activeOpacity={0.88}
          >
            <Text style={styles.enrollText}>Start day 1</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    )
  }, [program, progressPct, completedDays.length, isEnrolled, dispatch, programId])

  if (!program) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation)} />
        <Text style={styles.title}>Journey not found</Text>
      </SafeAreaView>
    )
  }

  const renderDay = ({ item }: { item: LocalProgramDay }) => {
    const done = completedDays.includes(String(item.dayIndex))
    const isToday = isEnrolled && item.dayIndex === nextDay && !done
    const locked = isEnrolled && item.dayIndex > nextDay
    const course = resolveProgramCourse(item.courseId)

    return (
      <View style={[styles.dayRow, isToday && styles.dayRowToday]}>
        <View style={styles.dayBadge}>
          {done ? (
            <Icon name="checkmark-circle" size={28} color={YogaTheme.accent} />
          ) : (
            <Text style={[styles.dayNum, isToday && styles.dayNumToday]}>{item.dayIndex}</Text>
          )}
        </View>
        <View style={styles.dayInfo}>
          <Text style={styles.dayTitle}>{course?.name ?? item.title}</Text>
          {course ? (
            <>
              <Text style={styles.dayBenefit} numberOfLines={2}>
                {course.benefit_headline}
              </Text>
              <Text style={styles.dayMeta}>
                Day {item.dayIndex} · {course.duration_minutes} min · {course.level}
              </Text>
            </>
          ) : (
            <Text style={styles.dayMeta}>{item.title}</Text>
          )}
        </View>
        {isToday ? (
          <TouchableOpacity
            style={styles.startDayBtn}
            onPress={() => {
              if (!requireYogaCourse(item.courseId)) {
                return
              }
              navigation.navigate('GuidedSession', { courseId: item.courseId })
            }}
          >
            <Text style={styles.startDayText}>Start</Text>
          </TouchableOpacity>
        ) : locked ? (
          <Icon name="lock-closed" size={18} color={YogaTheme.textMuted} />
        ) : done ? null : (
          <TouchableOpacity
            onPress={() => navigation.navigate('YogaCourseDetail', { courseId: item.courseId })}
          >
            <Text style={styles.previewLink}>Preview</Text>
          </TouchableOpacity>
        )}
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation)} />
      </View>
      {Platform.OS === 'web' ? (
        <ScreenScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
          {listHeader}
          {program.days.map((item) => (
            <View key={String(item.dayIndex)}>{renderDay({ item })}</View>
          ))}
        </ScreenScrollView>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={program.days}
          keyExtractor={(d) => String(d.dayIndex)}
          ListHeaderComponent={listHeader}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          renderItem={renderDay}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.appBackground },
  topBar: { paddingHorizontal: YogaTheme.spacing.md },
  hero: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 20,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 30,
    color: YogaTheme.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  description: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginBottom: 20,
  },
  progressRing: {
    alignSelf: 'flex-start',
    backgroundColor: YogaTheme.accentLight,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: YogaTheme.radius.lg,
    marginBottom: 16,
  },
  progressPct: {
    fontFamily: NumericFonts.bold,
    fontSize: 32,
    color: HomeStudioTheme.leaf,
  },
  progressLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
  },
  enrollBtn: {
    backgroundColor: YogaTheme.accent,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    alignItems: 'center',
  },
  enrollText: { color: '#0B1411', fontSize: 16, fontFamily: HomeFonts.bold },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 10,
    padding: 14,
    backgroundColor: YogaTheme.cardBackground,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  dayRowToday: {
    borderColor: YogaTheme.accent,
    backgroundColor: YogaTheme.accentLight,
  },
  dayBadge: { width: 36, alignItems: 'center', marginRight: 12 },
  dayNum: { fontSize: 18, fontFamily: HomeFonts.bold, color: HomeStudioTheme.textMuted },
  dayNumToday: { color: HomeStudioTheme.leaf },
  dayInfo: { flex: 1 },
  dayTitle: { fontSize: 15, fontFamily: HomeFonts.bold, color: YogaTheme.textPrimary },
  dayBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  dayMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 4,
  },
  startDayBtn: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.pill,
  },
  startDayText: { color: '#0B1411', fontFamily: HomeFonts.bold, fontSize: 14 },
  previewLink: { fontSize: 13, fontFamily: HomeFonts.semiBold, color: HomeStudioTheme.leaf },
})
