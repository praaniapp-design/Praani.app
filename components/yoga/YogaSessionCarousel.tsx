import React from 'react'
import { FlatList, StyleSheet } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import type { YogaCourse } from '../../data/yoga-types'
import { YogaSessionCard } from './YogaSessionCard'

type Props = {
  courses: YogaCourse[]
  onPressCourse: (course: YogaCourse) => void
}

export const YogaSessionCarousel: React.FC<Props> = ({ courses, onPressCourse }) => {
  if (courses.length === 0) {
    return null
  }

  return (
    <FlatList
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      data={courses}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <YogaSessionCard course={item} onPress={() => onPressCourse(item)} />
      )}
    />
  )
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 4,
  },
})
