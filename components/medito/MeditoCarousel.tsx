import React from 'react'

import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'

import type { MeditoCarouselItem } from '../../types/medito'
import { displaySessionTitle } from '../../utils/displaySessionText'

import { MeditoCoverImage } from './MeditoCoverImage'

import { MeditoFavoriteButton } from './MeditoFavoriteButton'

type Props = {
  items: MeditoCarouselItem[]

  onPressItem: (item: MeditoCarouselItem) => void

  isFavorite?: (id: string) => boolean

  onToggleFavorite?: (item: MeditoCarouselItem) => void
}

export const MeditoCarousel: React.FC<Props> = ({
  items,

  onPressItem,

  isFavorite,

  onToggleFavorite,
}) => {
  if (items.length === 0) return null

  return (
    <FlatList
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      data={items}
      keyExtractor={(item, index) => (item.id ? `${item.id}-${index}` : `carousel-${index}`)}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => {
        const favorited = isFavorite?.(item.id) ?? false

        return (
          <TouchableOpacity
            style={styles.card}
            onPress={() => onPressItem(item)}
            activeOpacity={0.9}
          >
            <MeditoCoverImage url={item.coverUrl} style={styles.image} />

            <View style={styles.overlay}>
              {onToggleFavorite ? (
                <MeditoFavoriteButton
                  isFavorite={favorited}
                  onPress={() => onToggleFavorite(item)}
                  style={styles.heart}
                />
              ) : null}

              <Text style={styles.title}>{displaySessionTitle(item.title)}</Text>

              {item.subtitle ? (
                <Text style={styles.subtitle}>{displaySessionTitle(item.subtitle)}</Text>
              ) : null}
            </View>
          </TouchableOpacity>
        )
      }}
    />
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: PraaniTheme.spacing.lg, gap: 12 },

  card: {
    width: 280,

    height: 160,

    borderRadius: PraaniTheme.radius.card,

    overflow: 'hidden',

    marginRight: 12,
  },

  image: { width: '100%', height: '100%' },

  overlay: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor: HomeStudioTheme.accentLine,

    justifyContent: 'flex-end',

    padding: 16,
  },

  heart: {
    position: 'absolute',

    top: 10,

    right: 10,
  },

  title: {
    fontFamily: HomeFonts.extraBold,
    color: HomeStudioTheme.textPrimary,
    fontSize: 20,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: HomeStudioTheme.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
})
