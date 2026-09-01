import React from 'react'

import { FlatList, StyleSheet } from 'react-native'

import YogaTheme from '../../constants/YogaTheme'

import type { MeditoPack } from '../../types/medito'

import { MeditoPackCard } from './MeditoPackCard'

type Props = {
  packs: MeditoPack[]

  onPressPack: (pack: MeditoPack) => void

  isFavorite?: (id: string) => boolean

  onToggleFavorite?: (pack: MeditoPack) => void
}

export const MeditoPackCarousel: React.FC<Props> = ({
  packs,

  onPressPack,

  isFavorite,

  onToggleFavorite,
}) => {
  if (packs.length === 0) {
    return null
  }

  return (
    <FlatList
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      data={packs}
      keyExtractor={(p) => p.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <MeditoPackCard
          pack={item}
          variant="carousel"
          onPress={() => onPressPack(item)}
          isFavorite={isFavorite?.(item.id)}
          onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
        />
      )}
    />
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: YogaTheme.spacing.lg, paddingBottom: 8 },
})
