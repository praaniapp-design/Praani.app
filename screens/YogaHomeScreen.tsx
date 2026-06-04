import React, { useMemo } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { useSelector } from 'react-redux'
import {
  LOCAL_PROGRAMS,
  EDITORIAL_COLLECTIONS,
  getProgramById,
  getYogaCourseById,
} from '../data/yoga-data'
import { YogaTodayCard } from '../components/yoga/YogaTodayCard'
import { YogaJourneyCard } from '../components/yoga/YogaJourneyCard'
import { YogaCollectionGrid } from '../components/yoga/YogaCollectionGrid'
import { YogaSessionCard } from '../components/yoga/YogaSessionCard'
import { YogaStreakBar } from '../components/yoga/YogaStreakBar'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import YogaTheme from '../constants/YogaTheme'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { practicedToday } from '../engine/dailySessionPicker'
import { getQuickPickCourseId } from '../utils/yogaQuickPick'
import { getTimeOfDayGreeting } from '../utils/greeting'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaHome'>
}

export const YogaHomeScreen: React.FC<Props> = ({ navigation }) => {
  const streak = useSelector((s: RootState) => s.yoga?.currentStreak ?? 0)
  const totalMinutes = useSelector((s: RootState) => s.yoga?.totalMinutesPracticed ?? 0)
  const lastPracticeDay = useSelector((s: RootState) => s.yoga?.lastPracticeDay ?? null)
  const activeProgram = useSelector((s: RootState) => s.yoga?.activeProgram ?? null)

  const doneToday = practicedToday(lastPracticeDay)
  const programDef = activeProgram ? getProgramById(activeProgram.id) : null
  const quickPickId = useMemo(() => getQuickPickCourseId(), [])
  const quickPickCourse = getYogaCourseById(quickPickId)
  const greeting = useMemo(() => getTimeOfDayGreeting(), [])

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
          <Text style={styles.wordmark}>Yoga</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.greetingBlock}>
          <Text style={styles.greetingDisplay}>{greeting}</Text>
          <Text style={styles.greetingSub}>Ready for your practice?</Text>
        </View>

        <YogaStreakBar streak={streak} totalMinutes={totalMinutes} doneToday={doneToday} />

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Made for your desk</Text>
        <TouchableOpacity
          style={styles.deskCard}
          onPress={() => startCourse('chair-professional-10')}
          activeOpacity={0.9}
        >
          <Text style={styles.deskTitle}>Desk yoga reset</Text>
          <Text style={styles.deskSub}>10 min · seated · no mat · at your chair</Text>
          <Text style={styles.deskCta}>Start desk session →</Text>
        </TouchableOpacity>

        <Text style={styles.sectionLabel}>Today</Text>
        <YogaTodayCard
          activeProgram={activeProgram}
          programDef={programDef ?? null}
          fallbackCourseId={quickPickId}
          onContinueProgram={startCourse}
          onStartFallback={startCourse}
        />

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Your journeys</Text>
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

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Collections</Text>
        <YogaCollectionGrid
          collections={EDITORIAL_COLLECTIONS}
          onPressCollection={(id) =>
            navigation.navigate('YogaExplore', { initialFilter: `editorial:${id}` })
          }
        />

        <Text style={[styles.sectionLabel, styles.sectionSpaced]}>Quick session</Text>
        {quickPickCourse ? (
          <YogaSessionCard
            course={quickPickCourse}
            variant="premium"
            onPress={() => openCourse(quickPickCourse.id)}
          />
        ) : null}

        <TouchableOpacity
          style={styles.browseLink}
          onPress={() => navigation.navigate('YogaExplore', {})}
          activeOpacity={0.7}
        >
          <Text style={styles.browseLinkText}>Browse all sessions →</Text>
        </TouchableOpacity>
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
    fontSize: 20,
    fontWeight: '700',
    color: YogaTheme.textPrimary,
  },
  headerSpacer: { width: 44 },
  greetingBlock: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 8,
  },
  greetingDisplay: {
    ...YogaTheme.typography.display,
    color: YogaTheme.textPrimary,
    marginBottom: 4,
  },
  greetingSub: {
    ...YogaTheme.typography.body,
    color: YogaTheme.textSecondary,
  },
  sectionLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    ...YogaTheme.typography.sectionLabel,
    color: YogaTheme.textMuted,
    marginBottom: 10,
    marginTop: 20,
  },
  sectionSpaced: { marginTop: 24 },
  journeyRow: {
    paddingLeft: YogaTheme.spacing.lg,
    paddingRight: YogaTheme.spacing.md,
    paddingBottom: 4,
  },
  browseLink: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingBottom: 40,
  },
  browseLinkText: {
    fontSize: 15,
    fontWeight: '600',
    color: YogaTheme.accent,
  },
  deskCard: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 8,
    padding: 18,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.surface,
  },
  deskTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  deskSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.72)',
    marginBottom: 10,
  },
  deskCta: {
    fontSize: 14,
    fontWeight: '600',
    color: YogaTheme.accentMuted,
  },
})
