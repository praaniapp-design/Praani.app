import React from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { useDispatch, useSelector } from 'react-redux'
import { getProgramById, nextUnlockedProgramDay, resolveProgramCourse } from '../data/yoga-data'
import { Button, PressScale, Screen, Sphere, Text, useEntrance } from '../components/ds'
import Theme from '../constants/theme'
import type { MainStackParamList } from '../types'
import type { RootState } from '../redux/store'
import type { LocalProgramDay } from '../data/yoga/local-programs'
import { startProgram } from '../redux/yogaSlice'
import { requireYogaCourse } from '../services/billing/requireMembershipAccess'
import { goBackOrHome } from '../utils/navigateToMain'

const C = Theme.color

type Props = {
  route: RouteProp<MainStackParamList, 'YogaJourneyDetail'>
  navigation: StackNavigationProp<MainStackParamList, 'YogaJourneyDetail'>
}

export const YogaJourneyDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const programId = route.params?.programId
  const dispatch = useDispatch()
  const program = programId ? getProgramById(programId) : undefined
  const activeProgram = useSelector((s: RootState) => s.yoga?.activeProgram ?? null)

  const isEnrolled = activeProgram?.id === programId
  const completedDays = isEnrolled ? activeProgram.completedDays : []
  const nextDay = program ? nextUnlockedProgramDay(program, completedDays) : 1
  const progressPct = program ? Math.round((completedDays.length / program.totalDays) * 100) : 0
  const e0 = useEntrance(0)
  const e1 = useEntrance(1)
  const back = (
    <PressScale
      onPress={() => goBackOrHome(navigation)}
      accessibilityLabel="Back"
      style={styles.back}
    >
      <Text variant="body">‹</Text>
    </PressScale>
  )
  if (!program) {
    return (
      <Screen>
        {back}
        <Text variant="title" style={{ marginTop: 24 }}>
          Journey not found
        </Text>
      </Screen>
    )
  }

  return (
    <Screen>
      {back}
      <Animated.View style={[styles.hero, e0]}>
        <Sphere size={96} />
      </Animated.View>
      <Animated.View style={e1}>
        <Text variant="eyebrow" tone="accent" style={styles.c}>
          {`${program.totalDays} DAYS · ${completedDays.length} DONE`}
        </Text>
        <Text variant="display" style={[styles.c, styles.title]}>
          {program.name}
        </Text>
        <Text variant="body" tone="secondary" style={[styles.c, styles.sub]}>
          {program.description}
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progressPct}%` }]} />
        </View>
        {!isEnrolled ? (
          <Button
            label="Start day 1"
            onPress={() => programId && dispatch(startProgram(programId))}
            style={{ marginTop: 24 }}
          />
        ) : null}
      </Animated.View>
      <View style={{ marginTop: 32 }}>
        {program.days.map((item: LocalProgramDay) => {
          const done = completedDays.includes(String(item.dayIndex))
          const isToday = isEnrolled && item.dayIndex === nextDay && !done
          const locked = isEnrolled && item.dayIndex > nextDay
          const course = resolveProgramCourse(item.courseId)
          const act = () => {
            if (locked) {
              return
            }
            if (isToday) {
              if (!requireYogaCourse(item.courseId)) {
                return
              }
              navigation.navigate('GuidedSession', { courseId: item.courseId })
            } else {
              navigation.navigate('YogaCourseDetail', { courseId: item.courseId })
            }
          }
          return (
            <PressScale
              key={String(item.dayIndex)}
              onPress={act}
              accessibilityLabel={`Day ${item.dayIndex}, ${course?.name ?? item.title}${
                locked ? ', locked' : ''
              }`}
              style={[styles.row, isToday && styles.rowToday]}
            >
              <Text variant="body" tone={done || isToday ? 'accent' : 'secondary'} style={styles.n}>
                {done ? '✓' : item.dayIndex}
              </Text>
              <View style={{ flex: 1 }}>
                <Text variant="body" numberOfLines={1}>
                  {course?.name ?? item.title}
                </Text>
                {course ? (
                  <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                    {course.duration_minutes} min · {course.level}
                  </Text>
                ) : null}
              </View>
              <Text variant="caption" tone={isToday ? 'accent' : 'secondary'}>
                {locked ? 'Locked' : isToday ? 'Start' : done ? 'Done' : 'Preview'}
              </Text>
            </PressScale>
          )
        })}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -12 },
  hero: { alignItems: 'center', height: 140, justifyContent: 'center' },
  c: { textAlign: 'center' },
  title: { marginTop: 8 },
  sub: { marginTop: 12 },
  track: {
    height: 3,
    borderRadius: 2,
    backgroundColor: C.hairline,
    marginTop: 24,
    overflow: 'hidden',
  },
  fill: { height: 3, backgroundColor: C.accent },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.hairline,
  },
  rowToday: { backgroundColor: 'rgba(143,209,168,0.06)' },
  n: { width: 24, textAlign: 'center', fontFamily: 'Inter_500Medium' },
})
