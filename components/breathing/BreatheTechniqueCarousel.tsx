import React from 'react'
import { FlatList, StyleSheet } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import type { BreathingTechnique } from '../../data/breathingTechniques'
import { BreatheTechniqueCard } from './BreatheTechniqueCard'

type Props = {
  techniques: BreathingTechnique[]
  onPressTechnique: (technique: BreathingTechnique) => void
  isFavorite?: (id: string) => boolean
  onToggleFavorite?: (technique: BreathingTechnique) => void
}

export const BreatheTechniqueCarousel: React.FC<Props> = ({
  techniques,
  onPressTechnique,
  isFavorite,
  onToggleFavorite,
}) => {
  if (techniques.length === 0) return null

  return (
    <FlatList
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      data={techniques}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <BreatheTechniqueCard
          technique={item}
          onPress={() => onPressTechnique(item)}
          isFavorite={isFavorite?.(item.id)}
          onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
        />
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
