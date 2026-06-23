import React, { useMemo } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { useSelector } from 'react-redux'
import {
  LOCAL_PROGRAMS,
  EDITORIAL_COLLECTIONS,
  getProgramById,
  getYogaCourseById,
  getYogaCourseCover,
  nextUnlockedProgramDay,
  resolveProgramCourse,
} from '../data/yoga-data'
import { YogaJourneyCard } from '../components/yoga/YogaJourneyCard'
import { YogaCollectionGrid } from '../components/yoga/YogaCollectionGrid'
import { YogaStreakBar } from '../components/yoga/YogaStreakBar'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import YogaTheme from '../constants/YogaTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { practicedToday } from '../engine/dailySessionPicker'
import { Icon } from '../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaHome'>
}

const FALLBACK_HERO = require('../assets/images/home/home-yoga-portrait.webp')

/** Time-aware flagship pick — the one class we recommend right now. */
function heroCourseIdForHour(hour: number): string {
  if (hour >= 5 && hour < 11) {
    return 'morning-flow'
  }
  if (hour >= 11 && hour < 15) {
    return 'corporate-lunch-12'
  }
  if (hour >= 15 && hour < 18) {
    return 'corporate-desk-8'
  }
  return 'evening-unwind'
}

function heroEyebrowForHour(hour: number): string {
  if (hour >= 5 && hour < 11) {
    return 'THIS MORNING’S CLASS'
  }
  if (hour >= 11 && hour < 18) {
    return 'TODAY’S CLASS'
  }
  return 'TONIGHT’S CLASS'
}

const QUICK_PICK_IDS = ['corporate-boardroom-6', 'corporate-desk-8', 'chair-professional-10']

export const YogaHomeScreen: React.FC<Props> = ({ navigation }) => {
  const streak = useSelector((s: RootState) => s.yoga?.currentStreak ?? 0)
  const totalMinutes = useSelector((s: RootState) => s.yoga?.totalMinutesPracticed ?? 0)
  const lastPracticeDay = useSelector((s: RootState) => s.yoga?.lastPracticeDay ?? null)
  const activeProgram = useSelector((s: RootState) => s.yoga?.activeProgram ?? null)

  const doneToday = practicedToday(lastPracticeDay)
  const hour = useMemo(() => new Date().getHours(), [])

  // Hero: continue an active series, otherwise the time-of-day flagship.
  const hero = useMemo(() => {
    if (activeProgram) {
      const prog = getProgramById(activeProgram.id)
      if (prog) {
        const day = nextUnlockedProgramDay(prog, activeProgram.completedDays)
        const dayDef = prog.days.find((d) => d.dayIndex === day)
        const course = dayDef ? resolveProgramCourse(dayDef.courseId) ?? null : null
        if (course) {
          return {
            course,
            eyebrow: `CONTINUE · DAY ${day} OF ${prog.totalDays}`,
            sub: prog.name,
          }
        }
      }
    }
    const course = getYogaCourseById(heroCourseIdForHour(hour))
    return course ? { course, eyebrow: heroEyebrowForHour(hour), sub: course.subtitle } : null
  }, [activeProgram, hour])

  const quickPicks = useMemo(
    () =>
      QUICK_PICK_IDS.filter((id) => id !== hero?.course.id)
        .map((id) => getYogaCourseById(id))
        .filter((c): c is NonNullable<typeof c> => c != null)
        .slice(0, 3),
    [hero]
  )

  const openCourse = (courseId: string) => {
    navigation.navigate('YogaCourseDetail', { courseId })
  }

  const startCourse = (courseId: string) => {
    navigation.navigate('GuidedSession', { courseId })
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenScrollView keyboardDismissMode="on-drag">
        <View style={styles.header}>
          <HeaderBackButton onPress={() => navigation.goBack()} />
          <Text style={styles.wordmark}>Yoga Studio</Text>
          <View style={styles.headerSpacer} />
        </View>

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
              colors={['rgba(10,11,20,0.05)', 'rgba(10,11,20,0.5)', 'rgba(10,11,20,0.94)']}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroContent}>
              <View style={styles.heroTopRow}>
                <Text style={styles.heroEyebrow}>{hero.eyebrow}</Text>
                {doneToday ? (
                  <View style={styles.doneChip}>
                    <Icon name="checkmark" size={11} color="#0A0B14" />
                    <Text style={styles.doneChipText}>Practiced today</Text>
                  </View>
                ) : null}
              </View>
              <View>
                <Text style={styles.heroTitle}>{hero.course.name}</Text>
                <Text style={styles.heroSub} numberOfLines={1}>
                  {hero.sub}
                </Text>
                <View style={styles.heroBottomRow}>
                  <View style={styles.heroMeta}>
                    <View style={styles.metaChip}>
                      <Icon name="time-outline" size={12} color="#E5E7EB" />
                      <Text style={styles.metaChipText}>{hero.course.duration_minutes} min</Text>
                    </View>
                    <View style={styles.metaChip}>
                      <Text style={styles.metaChipText}>{hero.course.level}</Text>
                    </View>
                  </View>
                  <View style={styles.heroStart}>
                    <Icon name="play" size={14} color="#0A0B14" />
                    <Text style={styles.heroStartText}>Start</Text>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ) : null}

        <YogaStreakBar streak={streak} totalMinutes={totalMinutes} doneToday={doneToday} />

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Series</Text>
        <Text style={styles.sectionHint}>Multi-day paths — one class a day, built to progress</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.journeyRow}
          nestedScrollEnabled
        >
          {LOCAL_PROGRAMS.map((p) => (
            <YogaJourneyCard
              key={p.id}
              program={p}
              completedDays={activeProgram?.id === p.id ? activeProgram.completedDays : []}
              isActive={activeProgram?.id === p.id}
              onPress={() => navigation.navigate('YogaJourneyDetail', { programId: p.id })}
            />
          ))}
        </ScrollView>

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>What does your body need?</Text>
        <YogaCollectionGrid
          collections={EDITORIAL_COLLECTIONS}
          onPressCollection={(id) =>
            navigation.navigate('YogaExplore', { initialFilter: `editorial:${id}` })
          }
        />

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Short on time</Text>
        <View style={styles.quickList}>
          {quickPicks.map((c, i) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.quickRow, i === quickPicks.length - 1 && styles.quickRowLast]}
              onPress={() => openCourse(c.id)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`${c.name}, ${c.duration_minutes} minutes`}
            >
              <View style={styles.quickDuration}>
                <Text style={styles.quickDurationText}>{c.duration_minutes}</Text>
                <Text style={styles.quickDurationUnit}>min</Text>
              </View>
              <View style={styles.quickText}>
                <Text style={styles.quickTitle} numberOfLines={1}>
                  {c.name}
                </Text>
                <Text style={styles.quickSub} numberOfLines={1}>
                  {c.benefit_headline}
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} color={YogaTheme.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footerLinks}>
          <TouchableOpacity
            style={styles.footerRow}
            onPress={() => navigation.navigate('YogaExplore', {})}
            accessibilityRole="button"
          >
            <Icon name="grid-outline" size={18} color={YogaTheme.accent} />
            <Text style={styles.footerText}>Browse all classes</Text>
            <Icon name="chevron-forward" size={16} color={YogaTheme.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.footerRow}
            onPress={() => navigation.navigate('YogaSessionBuilder', undefined)}
            accessibilityRole="button"
          >
            <Icon name="construct-outline" size={18} color={YogaTheme.accent} />
            <Text style={styles.footerText}>Build your own class</Text>
            <Icon name="chevron-forward" size={16} color={YogaTheme.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.footerRow, styles.footerRowLast]}
            onPress={() => navigation.navigate('PoseLibrary', {})}
            accessibilityRole="button"
          >
            <Icon name="book-outline" size={18} color={YogaTheme.accent} />
            <Text style={styles.footerText}>Pose library</Text>
            <Icon name="chevron-forward" size={16} color={YogaTheme.textMuted} />
          </TouchableOpacity>
        </View>
      </ScreenScrollView>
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
    paddingBottom: 8,
  },
  wordmark: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: YogaTheme.textPrimary,
    letterSpacing: 0.2,
  },
  headerSpacer: { width: 44 },
  hero: {
    marginHorizontal: YogaTheme.spacing.lg,
    height: 280,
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
    color: '#5CE1E6',
  },
  doneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#5CE1E6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doneChipText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: '#0A0B14',
  },
  heroTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 32,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#D1D5DB',
    marginTop: 6,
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
    color: '#E5E7EB',
  },
  heroStart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  heroStartText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#0A0B14',
  },
  sectionLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    ...YogaTheme.typography.sectionLabel,
    color: YogaTheme.textMuted,
    marginBottom: 4,
    marginTop: 20,
  },
  sectionHint: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    marginBottom: 12,
  },
  sectionSpaced: { marginTop: 26 },
  journeyRow: {
    paddingLeft: YogaTheme.spacing.lg,
    paddingRight: YogaTheme.spacing.md,
    paddingBottom: 4,
  },
  quickList: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.surface,
    overflow: 'hidden',
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: YogaTheme.separator,
  },
  quickRowLast: { borderBottomWidth: 0 },
  quickDuration: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: YogaTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickDurationText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: YogaTheme.accent,
    lineHeight: 18,
  },
  quickDurationUnit: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 9,
    color: YogaTheme.accent,
  },
  quickText: { flex: 1 },
  quickTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: YogaTheme.textPrimary,
  },
  quickSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: YogaTheme.textSecondary,
    marginTop: 2,
  },
  footerLinks: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: 26,
    marginBottom: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.surface,
    overflow: 'hidden',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: YogaTheme.separator,
  },
  footerRowLast: { borderBottomWidth: 0 },
  footerText: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: YogaTheme.textPrimary,
  },
})
