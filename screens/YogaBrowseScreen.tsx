/**
 * Yoga. Categories first, then the classes in that category.
 * Player is the existing pose-and-timer session, with voice guidance for these classes (voice only, no music).
 */
import React, { useState } from 'react'
import { View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import Theme from '../constants/theme'
import { Button, PressScale, Screen, Text } from '../components/ds'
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

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaBrowse'>
}

export const YogaBrowseScreen: React.FC<Props> = ({ navigation }) => {
  const tabPad = useStudioHubTabBarPadding()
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
        <HeaderBackButton onPress={back} color={C.textPrimary} accessibilityLabel="Back" />
        <Text variant="display">{category ? category.label : 'Yoga'}</Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          {category
            ? category.line
            : 'Voice-guided classes. Follow the voice, the pose and the timer.'}
        </Text>

        {!category
          ? YOGA_SILENT_CATEGORIES.map((item) => (
              <PressScale
                key={item.id}
                onPress={() => setCategoryId(item.id)}
                testID={`yoga-category-${item.id}`}
                accessibilityLabel={item.label}
                style={{
                  marginTop: 12,
                  minHeight: 72,
                  borderRadius: 22,
                  borderWidth: 1,
                  borderColor: 'rgba(143,209,168,0.22)',
                  backgroundColor: C.surface,
                  paddingHorizontal: 18,
                  paddingVertical: 14,
                  justifyContent: 'center',
                }}
              >
                <Text variant="heading">{item.label}</Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
                  {item.courseIds.length} {item.courseIds.length === 1 ? 'class' : 'classes'}
                </Text>
              </PressScale>
            ))
          : courses.map((course) => {
              const open = canStartYogaCourse(course.id)
              return (
                <View key={course.id} style={{ marginTop: 18 }}>
                  <Text variant="heading">{course.name}</Text>
                  <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
                    {course.duration_minutes} min
                  </Text>
                  <Button
                    label={open ? 'Start' : 'Membership'}
                    play={open}
                    onPress={() => start(course.id)}
                    testID={`yoga-class-${course.id}`}
                    style={{ alignSelf: 'stretch', marginTop: 12 }}
                  />
                </View>
              )
            })}
      </Screen>
      <StudioHubTabBar />
    </View>
  )
}
