import React, { useMemo } from 'react'
import { HealthNote } from '../moment/next/components/Safety'
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { useSelector } from 'react-redux'
import {
  getProgramById,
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
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, EyebrowType, HomeFonts } from '../constants/HomeTypography'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { practicedToday } from '../engine/dailySessionPicker'
import { Icon } from '../components/ui/Icon'
import { StudioStateMessage } from '../components/ui/StudioStateMessage'
import { useContentAccess } from '../hooks/useContentAccess'
import { navigateToMain } from '../utils/navigateToMain'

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
  const { tryYogaCourse, canStartYogaCourse } = useContentAccess()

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
    }
  }, [activeProgram])

  const startCourse = (courseId: string) => {
    if (!tryYogaCourse(courseId)) {
      return
    }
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
            onPress={() => navigateToMain(navigation)}
            accessibilityLabel="Back to home"
          />
          <Text style={styles.wordmark}>Yoga</Text>
          <View style={styles.headerSpacer} />
        </View>

        <Text style={styles.intro}>A class for today.</Text>

        {hero ? (
          <TouchableOpacity
            style={styles.hero}
            onPress={() => startCourse(hero.course.id)}
            activeOpacity={0.93}
            accessibilityRole="button"
            accessibilityLabel={
              canStartYogaCourse(hero.course.id)
                ? `Start ${hero.course.name}, ${hero.course.duration_minutes} minutes`
                : `See membership, ${hero.course.name}`
            }
          >
            <Image
              source={getYogaCourseCover(hero.course.id) ?? FALLBACK_HERO}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <View style={styles.heroContent}>
              <View style={styles.heroTopRow}>
                <Text style={styles.heroEyebrow}>{hero.eyebrow}</Text>
                {doneToday ? (
                  <View style={styles.doneChip}>
                    <Icon name="checkmark" size={11} color={HomeStudioTheme.ink} />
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
                      <Icon name="time-outline" size={12} color={HomeStudioTheme.ink} />
                      <Text style={styles.metaChipText}>{hero.course.duration_minutes} min</Text>
                    </View>
                    <View style={styles.metaChip}>
                      <Text style={styles.metaChipText}>{hero.course.level}</Text>
                    </View>
                  </View>
                  <View style={styles.heroStart}>
                    <Icon
                      name={canStartYogaCourse(hero.course.id) ? 'play' : 'lock-closed'}
                      size={12}
                      color="#EEF3EE"
                      style={styles.heroPlayIcon}
                    />
                    <Text style={styles.heroStartText}>
                      {canStartYogaCourse(hero.course.id) ? 'Start' : 'See membership'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <StudioStateMessage
            title="No class available"
            body="Browse the pose library or open courses below."
            actionLabel="Pose library"
            onAction={() => navigation.navigate('PoseLibrary', {})}
          />
        )}

        {streak > 0 || totalMinutes > 0 ? (
          <YogaStreakBar streak={streak} totalMinutes={totalMinutes} doneToday={doneToday} />
        ) : null}

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>New to yoga?</Text>
        <Text style={styles.sectionHint}>Three gentle classes.</Text>
        <View style={styles.classList}>
          {beginnerPicks.map((row, i) => (
            <TouchableOpacity
              key={row.course.id}
              style={[styles.classRow, i === beginnerPicks.length - 1 && styles.classRowLast]}
              onPress={() => startCourse(row.course.id)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={
                canStartYogaCourse(row.course.id)
                  ? `Start ${row.course.name}, ${row.course.duration_minutes} minutes`
                  : `See membership, ${row.course.name}`
              }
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
              {canStartYogaCourse(row.course.id) ? (
                <View style={styles.playBtn}>
                  <Icon name="play" size={16} color={HomeStudioTheme.leaf} />
                </View>
              ) : (
                <View style={styles.lockChip}>
                  <Icon name="lock-closed" size={12} color={HomeStudioTheme.leaf} />
                  <Text style={styles.seeMembership}>See membership</Text>
                </View>
              )}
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
                ? `Day ${programCard.completedDays.length + 1} of ${programCard.program.totalDays}`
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

        <TouchableOpacity
          style={styles.browseAll}
          onPress={() => navigation.navigate('PoseLibrary', {})}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Browse pose library"
        >
          <Text style={styles.browseAllText}>Pose library</Text>
          <Icon name="chevron-forward" size={18} color={PraaniTheme.ink} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.browseAll}
          onPress={() => navigation.navigate('YogaExplore')}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Browse all yoga courses"
        >
          <Text style={styles.browseAllText}>Browse all courses</Text>
          <Icon name="chevron-forward" size={18} color={PraaniTheme.ink} />
        </TouchableOpacity>
        <HealthNote style={{ marginHorizontal: 20, marginBottom: 24 }} />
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
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    lineHeight: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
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
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    marginBottom: 14,
    ...YogaTheme.shadows.card,
  },
  heroImage: { width: '100%', height: 190, backgroundColor: '#14231D' },
  heroContent: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 8,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroEyebrow: {
    ...EyebrowType,
    color: YogaTheme.success,
  },
  doneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doneChipText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: HomeStudioTheme.ink,
  },
  heroTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 24,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 29,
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
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  metaChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.ink,
  },
  heroStart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primary,
  },
  heroPlayIcon: { marginLeft: 1 },
  heroStartText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#0B1411',
  },
  sectionLabel: {
    ...EyebrowType,
    paddingHorizontal: YogaTheme.spacing.lg,
    color: HomeStudioTheme.leaf,
    marginBottom: 4,
    marginTop: 20,
  },
  sectionHint: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  sectionSpaced: { marginTop: 24 },
  browseAll: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.surface,
  },
  browseAllText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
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
    color: PraaniTheme.ink,
  },
  classLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  classMeta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    marginTop: 6,
  },
  seeMembership: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
  },
  lockChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: YogaTheme.accentLight,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: YogaTheme.accentLight,
    borderWidth: 1,
    borderColor: YogaTheme.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  programWrap: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 4,
  },
})
