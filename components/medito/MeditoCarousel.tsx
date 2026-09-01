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
  if (items.length === 0) {
    return null
  }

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
            <View style={styles.imageWrap}>
              <MeditoCoverImage url={item.coverUrl} style={styles.image} />

              {onToggleFavorite ? (
                <MeditoFavoriteButton
                  isFavorite={favorited}
                  onPress={() => onToggleFavorite(item)}
                  style={styles.heart}
                />
              ) : null}
            </View>

            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>
                {displaySessionTitle(item.title)}
              </Text>

              {item.subtitle ? (
                <Text style={styles.subtitle} numberOfLines={2}>
                  {displaySessionTitle(item.subtitle)}
                </Text>
              ) : null}
            </View>
          </TouchableOpacity>
        )
      }}
    />
  )
}

const IMAGE_HEIGHT = 156

const styles = StyleSheet.create({
  list: { paddingHorizontal: PraaniTheme.spacing.lg, gap: 12 },

  card: {
    width: 260,
    borderRadius: PraaniTheme.radius.card,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },

  imageWrap: {
    position: 'relative',
  },

  image: { width: '100%', height: IMAGE_HEIGHT },

  heart: {
    position: 'absolute',
    top: 10,
    right: 10,
  },

  info: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
  },

  title: {
    fontFamily: HomeFonts.extraBold,
    color: HomeStudioTheme.textPrimary,
    fontSize: 16,
    letterSpacing: -0.3,
    lineHeight: 20,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: HomeStudioTheme.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
})
