import React, { useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import {
  getStudioCategoryLabel,
  getStudioSessionMeta,
  getYogaCourseById,
  POSE_MAP,
} from '../data/yoga-data'
import { resolveCourseSchedule } from '../data/yoga-courses'
import { Button, PressScale, Screen, Sphere, Text, useEntrance } from '../components/ds'
import Theme from '../constants/theme'
import type { MainStackParamList } from '../types'
import { useContentAccess } from '../hooks/useContentAccess'
import { goBackOrHome } from '../utils/navigateToMain'

const C = Theme.color

type Props = {
  route: RouteProp<MainStackParamList, 'YogaCourseDetail'>
  navigation: StackNavigationProp<MainStackParamList, 'YogaCourseDetail'>
}

export const YogaCourseDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { tryYogaCourse, canStartYogaCourse } = useContentAccess()
  const courseId = route.params?.courseId
  const course = courseId ? getYogaCourseById(courseId) : undefined
  const [open, setOpen] = useState(true)
  const e0 = useEntrance(0)
  const e1 = useEntrance(1)
  const e2 = useEntrance(2)
  const back = (
    <PressScale onPress={() => goBackOrHome(navigation)} accessibilityLabel="Back" style={s.back}>
      <Text variant="body">‹</Text>
    </PressScale>
  )
  if (!course) {
    return (
      <Screen>
        {back}
        <Text variant="title" style={{ marginTop: 24 }}>
          Session not found
        </Text>
      </Screen>
    )
  }
  const sequence = resolveCourseSchedule(course)
  const meta = getStudioSessionMeta(course.id)
  const locked = !canStartYogaCourse(course.id)
  const best = meta?.bestFor ?? getStudioCategoryLabel(course.id)
  return (
    <View style={s.root}>
      <Screen bottomInset={140}>
        {back}
        <Animated.View style={[s.hero, e0]}>
          <Sphere size={104} />
        </Animated.View>
        <Animated.View style={e1}>
          <Text variant="eyebrow" tone="accent" style={s.c}>
            {`${course.level} · ${course.duration_minutes} MIN · ${sequence.length} POSES`.toUpperCase()}
          </Text>
          <Text variant="display" style={[s.c, s.title]}>
            {course.name}
          </Text>
          <Text variant="body" tone="secondary" style={[s.c, s.sub]}>
            {course.benefit_headline}
          </Text>
          {best ? (
            <Text variant="caption" tone="warm" style={[s.c, { marginTop: 12 }]}>
              {best}
            </Text>
          ) : null}
        </Animated.View>
        <Animated.View style={e2}>
          <PressScale
            onPress={() => setOpen((v) => !v)}
            accessibilityLabel={`${open ? 'Hide' : 'Show'} all ${sequence.length} poses`}
            style={s.toggle}
          >
            <Text variant="eyebrow" tone="secondary">
              THE SEQUENCE
            </Text>
            <Text variant="body" tone="accent">
              {open ? 'Hide' : 'Show'}
            </Text>
          </PressScale>
          {open
            ? sequence.map((item, idx) => {
                const pose = POSE_MAP[item.pose_slug]
                if (!pose) {
                  return null
                }
                return (
                  <PressScale
                    key={`${item.pose_slug}-${idx}`}
                    onPress={() => navigation.navigate('PoseDetail', { poseSlug: pose.slug })}
                    accessibilityLabel={`${pose.english_name}, ${item.duration_seconds} seconds`}
                    style={s.row}
                  >
                    <Text variant="body" tone="secondary" style={s.idx}>
                      {idx + 1}
                    </Text>
                    <Text variant="body" style={s.rowT} numberOfLines={1}>
                      {pose.english_name}
                    </Text>
                    <Text variant="caption" tone="secondary">
                      {item.duration_seconds}s
                    </Text>
                  </PressScale>
                )
              })
            : null}
        </Animated.View>
      </Screen>
      <View style={s.footer} pointerEvents="box-none">
        <Button
          label={locked ? 'See membership' : 'Start session'}
          play={!locked}
          meta={locked ? undefined : `${course.duration_minutes} min`}
          onPress={() => {
            if (!tryYogaCourse(course.id)) {
              return
            }
            navigation.navigate('GuidedSession', { courseId: course.id })
          }}
        />
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -12 },
  hero: { alignItems: 'center', height: 150, justifyContent: 'center' },
  c: { textAlign: 'center' },
  title: { marginTop: 8 },
  sub: { marginTop: 12 },
  toggle: {
    minHeight: 44,
    marginTop: 32,
    borderBottomWidth: 1,
    borderBottomColor: C.hairline,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.hairline,
  },
  idx: { width: 20, textAlign: 'center' },
  rowT: { flex: 1 },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 16,
  },
})
