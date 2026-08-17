import React, { useMemo } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { useSelector } from 'react-redux'
import {
  getProgramById,
  getProgramAverageMinutes,
  getYogaCourseById,
  getYogaCourseCover,
  nextUnlockedProgramDay,
  resolveProgramCourse,
  YOGA_BEGINNER_PICKS,
  YOGA_HUB_PROGRAM_COPY,
  YOGA_HUB_PROGRAM_ID,
  heroCourseIdForHour,
  heroEyebrowForHour,
} from '../data/yoga-data'
import { YogaJourneyCard } from '../components/yoga/YogaJourneyCard'
import { YogaStreakBar } from '../components/yoga/YogaStreakBar'
import { YogaStudioBrowse } from '../components/yoga/YogaStudioBrowse'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import YogaTheme from '../constants/YogaTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { practicedToday } from '../engine/dailySessionPicker'
import { Icon } from '../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaHome'>
}

const FALLBACK_HERO = require('../assets/images/home/home-yoga-portrait.webp')

export const YogaHomeScreen: React.FC<Props> = ({ navigation }) => {
  const streak = useSelector((s: RootState) => s.yoga?.currentStreak ?? 0)
  const totalMinutes = useSelector((s: RootState) => s.yoga?.totalMinutesPracticed ?? 0)
  const lastPracticeDay = useSelector((s: RootState) => s.yoga?.lastPracticeDay ?? null)
  const activeProgram = useSelector((s: RootState) => s.yoga?.activeProgram ?? null)
  const tabPad = useStudioHubTabBarPadding()

  const doneToday = practicedToday(lastPracticeDay)
  const hour = useMemo(() => new Date().getHours(), [])

  const hero = useMemo(() => {
    if (activeProgram?.id === YOGA_HUB_PROGRAM_ID) {
      const prog = getProgramById(YOGA_HUB_PROGRAM_ID)
      if (prog) {
        const day = nextUnlockedProgramDay(prog, activeProgram.completedDays)
        const dayDef = prog.days.find((d) => d.dayIndex === day)
        const course = dayDef ? resolveProgramCourse(dayDef.courseId) ?? null : null
        if (course) {
          return {
            course,
            eyebrow: `DAY ${day} OF ${prog.totalDays}`,
            sub: course.benefit_headline,
          }
        }
      }
    }
    const course = getYogaCourseById(heroCourseIdForHour(hour))
    if (!course) {
      return null
    }
    return {
      course,
      eyebrow: heroEyebrowForHour(hour),
      sub: course.benefit_headline,
    }
  }, [activeProgram, hour])

  const beginnerPicks = useMemo(() => {
    const heroId = hero?.course.id
    return YOGA_BEGINNER_PICKS.filter((id) => id !== heroId)
      .slice(0, 3)
      .map((id) => {
        const course = getYogaCourseById(id)
        if (!course) {
          return null
        }
        return { course }
      })
      .filter((row): row is NonNullable<typeof row> => row != null)
  }, [hero])

  const programCard = useMemo(() => {
    const program = getProgramById(YOGA_HUB_PROGRAM_ID)
    if (!program) {
      return null
    }
    const isActive = activeProgram?.id === YOGA_HUB_PROGRAM_ID
    return {
      program,
      completedDays: isActive ? activeProgram.completedDays : [],
      isActive,
      avgMinutes: getProgramAverageMinutes(YOGA_HUB_PROGRAM_ID),
    }
  }, [activeProgram])

  const startCourse = (courseId: string) => {
    navigation.navigate('GuidedSession', { courseId })
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenScrollView
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: tabPad }}
      >
        <View style={styles.header}>
          <HeaderBackButton
            onPress={() => navigation.navigate('Main')}
            accessibilityLabel="Back to home"
          />
          <Text style={styles.wordmark}>Yoga</Text>
          <View style={styles.headerSpacer} />
        </View>

        <Text style={styles.intro}>
          Morning yoga at home. Tap a class to start — no experience needed.
        </Text>

        {hero ? (
          <TouchableOpacity
            style={styles.hero}
            onPress={() => startCourse(hero.course.id)}
            activeOpacity={0.93}
            accessibilityRole="button"
            accessibilityLabel={`Start ${hero.course.name}, ${hero.course.duration_minutes} minutes`}
          >
            <Image
              source={getYogaCourseCover(hero.course.id) ?? FALLBACK_HERO}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['rgba(11,20,18,0.05)', 'rgba(11,20,18,0.48)', 'rgba(11,20,18,0.92)']}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroContent}>
              <View style={styles.heroTopRow}>
                <Text style={styles.heroEyebrow}>{hero.eyebrow}</Text>
                {doneToday ? (
                  <View style={styles.doneChip}>
                    <Icon name="checkmark" size={11} color="#12241F" />
                    <Text style={styles.doneChipText}>Done today</Text>
                  </View>
                ) : null}
              </View>
              <View>
                <Text style={styles.heroTitle}>{hero.course.name}</Text>
                <Text style={styles.heroSub} numberOfLines={2}>
                  {hero.sub}
                </Text>
                <View style={styles.heroBottomRow}>
                  <View style={styles.heroMeta}>
                    <View style={styles.metaChip}>
                      <Icon name="time-outline" size={12} color={HomeStudioTheme.cream} />
                      <Text style={styles.metaChipText}>{hero.course.duration_minutes} min</Text>
                    </View>
                    <View style={styles.metaChip}>
                      <Text style={styles.metaChipText}>{hero.course.level}</Text>
                    </View>
                  </View>
                  <View style={styles.heroStartWrap}>
                    <LinearGradient
                      colors={HomeStudioTheme.playGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.heroStart}
                    >
                      <View style={styles.heroPlayDot}>
                        <Icon name="play" size={11} color={HomeStudioTheme.forest} />
                      </View>
                      <Text style={styles.heroStartText}>Start</Text>
                    </LinearGradient>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ) : null}

        <YogaStreakBar streak={streak} totalMinutes={totalMinutes} doneToday={doneToday} />

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>New to yoga?</Text>
        <Text style={styles.sectionHint}>
          Three gentle classes at home. Tap play — we guide you pose by pose.
        </Text>
        <View style={styles.classList}>
          {beginnerPicks.map((row, i) => (
            <TouchableOpacity
              key={row.course.id}
              style={[styles.classRow, i === beginnerPicks.length - 1 && styles.classRowLast]}
              onPress={() => startCourse(row.course.id)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`Start ${row.course.name}, ${row.course.duration_minutes} minutes`}
            >
              <View style={styles.classText}>
                <Text style={styles.classTitle} numberOfLines={1}>
                  {row.course.name}
                </Text>
                <Text style={styles.classLine} numberOfLines={2}>
                  {row.course.benefit_headline}
                </Text>
                <Text style={styles.classMeta}>
                  {row.course.duration_minutes} min · {row.course.level}
                </Text>
              </View>
              <View style={styles.playBtn}>
                <Icon name="play" size={16} color="#12241F" />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {programCard ? (
          <>
            <Text style={[styles.sectionLabel, styles.sectionSpaced]}>
              {YOGA_HUB_PROGRAM_COPY.eyebrow}
            </Text>
            <Text style={styles.sectionHint}>
              {programCard.isActive
                ? `Continue your ${programCard.program.totalDays}-day path — about ${programCard.avgMinutes} min per class`
                : YOGA_HUB_PROGRAM_COPY.line}
            </Text>
            <View style={styles.programWrap}>
              <YogaJourneyCard
                program={programCard.program}
                completedDays={programCard.completedDays}
                isActive={programCard.isActive}
                layout="full"
                onPress={() =>
                  navigation.navigate('YogaJourneyDetail', { programId: programCard.program.id })
                }
              />
            </View>
          </>
        ) : null}

        <YogaStudioBrowse onPressCourse={(course) => startCourse(course.id)} />
      </ScreenScrollView>
      <StudioHubTabBar />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.appBackground },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: 4,
    paddingBottom: 4,
  },
  wordmark: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  headerSpacer: { width: 44 },
  intro: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 12,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: HomeStudioTheme.textSecondary,
  },
  hero: {
    marginHorizontal: YogaTheme.spacing.lg,
    height: 260,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 14,
  },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroContent: {
    flex: 1,
    padding: 22,
    justifyContent: 'space-between',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: '#4ADE80',
  },
  doneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#4ADE80',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doneChipText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: '#12241F',
  },
  heroTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 30,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    lineHeight: 34,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginTop: 6,
    lineHeight: 20,
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  heroMeta: { flexDirection: 'row', gap: 8 },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  metaChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.cream,
  },
  heroStartWrap: {
    alignSelf: 'flex-start',
    borderRadius: 22,
    overflow: 'hidden',
  },
  heroStart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    paddingRight: 16,
  },
  heroPlayDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  heroStartText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  sectionLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: HomeStudioTheme.leaf,
    marginBottom: 4,
    marginTop: 20,
  },
  sectionHint: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  sectionSpaced: { marginTop: 24 },
  classList: {
    marginHorizontal: YogaTheme.spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.surface,
    overflow: 'hidden',
  },
  classRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: YogaTheme.separator,
  },
  classRowLast: { borderBottomWidth: 0 },
  classText: { flex: 1 },
  classTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 17,
    color: '#FFFFFF',
  },
  classLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  classMeta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    marginTop: 6,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: HomeStudioTheme.leaf,
    alignItems: 'center',
    justifyContent: 'center',
  },
  programWrap: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 4,
  },
})
