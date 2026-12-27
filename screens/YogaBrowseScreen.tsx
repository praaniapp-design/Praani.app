/**
 * Yoga. Categories first, then the classes in that category.
 * Player is the existing pose-and-timer session, with voice guidance for these classes (voice only, no music).
 */
import React, { useState } from 'react'
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSelector } from 'react-redux'
import type { StackNavigationProp } from '@react-navigation/stack'
import Theme from '../constants/theme'
import { Button, Card, PhotoRow, PhotoTile, Screen, SectionHead, Text } from '../components/ds'
import { COVER } from '../content/covers'
import { flowMinutes, POSE_FLOWS } from '../data/yoga/poseFlows'
import { getYogaCourseCover } from '../data/yoga-course-covers'
import type { RootState } from '../redux/store'
import { canAccessCustomYogaSession } from '../services/billing/contentAccess'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import {
  YOGA_SILENT_CATEGORIES,
  yogaSilentCategory,
  yogaSilentCourses,
} from '../data/yoga/silentCategories'
import { useContentAccess } from '../hooks/useContentAccess'
import { goBackOrHome } from '../utils/navigateToMain'
import type { MainStackParamList } from '../types'

const C = Theme.color

/** Each category shows the photo of its first class. */
const CATEGORY_COVER = Object.fromEntries(
  YOGA_SILENT_CATEGORIES.map((c) => [c.id, getYogaCourseCover(c.courseIds[0])])
)

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaBrowse'>
}

export const YogaBrowseScreen: React.FC<Props> = ({ navigation }) => {
  const tabPad = useStudioHubTabBarPadding()
  const wide = useWindowDimensions().width >= 768
  const member = useSelector((st: RootState) => canAccessCustomYogaSession(st))
  const { tryYogaCourse, canStartYogaCourse } = useContentAccess()
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const category = categoryId ? yogaSilentCategory(categoryId) : undefined
  const courses = category ? yogaSilentCourses(category) : []

  const back = () => {
    if (categoryId) {
      setCategoryId(null)
      return
    }
    goBackOrHome(navigation)
  }

  const start = (courseId: string) => {
    if (!tryYogaCourse(courseId)) {
      return
    }
    navigation.navigate('GuidedSession', { courseId })
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }} testID="yoga-browse">
      <Screen bottomInset={tabPad}>
        <View style={s.col}>
          <HeaderBackButton
            onPress={back}
            color={C.textPrimary}
            accessibilityLabel="Back"
            style={{ marginLeft: -12 }}
          />
          <Text variant="display">{category ? category.label : 'Yoga'}</Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
            {category ? category.line : 'Follow a voice, or follow the pose and the timer.'}
          </Text>

          {!category ? (
            <>
              <View style={{ marginTop: 28 }}>
                <SectionHead
                  title="Voice-guided classes"
                  sub="Pick what your body is asking for."
                />
                <View style={s.grid}>
                  {YOGA_SILENT_CATEGORIES.map((item) => (
                    <PhotoTile
                      key={item.id}
                      image={CATEGORY_COVER[item.id] ?? COVER.yoga}
                      title={item.label}
                      sub={item.line}
                      meta={`${item.courseIds.length} ${
                        item.courseIds.length === 1 ? 'class' : 'classes'
                      }`}
                      onPress={() => setCategoryId(item.id)}
                      testID={`yoga-category-${item.id}`}
                      accessibilityLabel={item.label}
                      containerStyle={{ width: wide ? '23.6%' : '48.2%' }}
                    />
                  ))}
                </View>
              </View>
              <View style={{ marginTop: 36 }}>
                <SectionHead title="Praani flows" sub="On-screen poses with a timer. No voice." />
                {POSE_FLOWS.map((f, i) => (
                  <PhotoRow
                    key={f.id}
                    image={f.image}
                    title={f.title}
                    sub={f.line}
                    meta={`${flowMinutes(f)} min · ${f.poses.length} poses${
                      f.free && !member ? ' · Free' : ''
                    }`}
                    locked={!f.free && !member}
                    last={i === POSE_FLOWS.length - 1}
                    onPress={() => navigation.navigate('PoseFlow', { flowId: f.id })}
                    testID={`yoga-flow-${f.id}`}
                  />
                ))}
              </View>
            </>
          ) : (
            courses.map((course) => {
              const open = canStartYogaCourse(course.id)
              return (
                <Card key={course.id} style={s.class}>
                  <Image
                    source={getYogaCourseCover(course.id)}
                    style={{ width: '100%', height: wide ? 260 : 180 }}
                    resizeMode="cover"
                    accessible={false}
                  />
                  <View style={{ padding: 18 }}>
                    <Text variant="heading">{course.name}</Text>
                    <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
                      {course.duration_minutes} min · {course.benefit_headline}
                    </Text>
                    <Button
                      label={open ? 'Start' : 'Membership'}
                      play={open}
                      onPress={() => start(course.id)}
                      testID={`yoga-class-${course.id}`}
                      style={{ alignSelf: 'stretch', marginTop: 14 }}
                    />
                  </View>
                </Card>
              )
            })
          )}
        </View>
      </Screen>
      <StudioHubTabBar />
    </View>
  )
}

const s = StyleSheet.create({
  col: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  class: { padding: 0, marginTop: 18 },
})
