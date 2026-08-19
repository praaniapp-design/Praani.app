import React from 'react'

import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'

import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'

import type { MeditoPack } from '../../types/medito'
import { displaySessionTitle } from '../../utils/displaySessionText'

import { MeditoCoverImage } from './MeditoCoverImage'

import { MeditoFavoriteButton } from './MeditoFavoriteButton'

type Props = {
  pack: MeditoPack

  onPress: () => void

  variant?: 'grid' | 'carousel'

  isFavorite?: boolean

  onToggleFavorite?: () => void

  style?: StyleProp<ViewStyle>
}

export const MeditoPackCard: React.FC<Props> = ({
  pack,

  onPress,

  variant = 'grid',

  isFavorite = false,

  onToggleFavorite,

  style,
}) => (
  <TouchableOpacity
    style={[styles.card, variant === 'carousel' && styles.cardCarousel, style]}
    onPress={onPress}
    activeOpacity={0.85}
  >
    <View style={styles.imageWrap}>
      <MeditoCoverImage url={pack.coverUrl} style={styles.image} />

      {onToggleFavorite ? (
        <MeditoFavoriteButton
          isFavorite={isFavorite}
          onPress={onToggleFavorite}
          style={styles.heart}
        />
      ) : null}
    </View>

    <View style={styles.info}>
      <Text style={styles.title} numberOfLines={2}>
        {displaySessionTitle(pack.title)}
      </Text>

      {pack.subtitle ? (
        <Text style={styles.subtitle} numberOfLines={1}>
          {displaySessionTitle(pack.subtitle)}
        </Text>
      ) : null}
    </View>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  card: {
    width: '47%',

    backgroundColor: PraaniTheme.card,

    borderRadius: PraaniTheme.radius.button,

    overflow: 'hidden',

    borderWidth: 1,

    borderColor: PraaniTheme.border,
  },

  cardCarousel: {
    width: 160,

    marginRight: 12,
  },

  imageWrap: { position: 'relative' },

  /** Fixed height avoids % + aspectRatio layout thrash on large web grids. */
  image: { width: '100%', height: 128 },

  heart: { position: 'absolute', top: 8, right: 8 },

  info: { padding: 12 },

  title: { fontSize: 14, fontWeight: '700', color: HomeStudioTheme.textPrimary },

  subtitle: { fontSize: 12, color: HomeStudioTheme.textSecondary, marginTop: 4 },
})
