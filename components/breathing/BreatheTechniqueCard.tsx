import React from 'react'
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { MeditoFavoriteButton } from '../medito/MeditoFavoriteButton'
import YogaTheme from '../../constants/YogaTheme'
import type { BreathingTechnique } from '../../data/breathingTechniques'

type Props = {
  technique: BreathingTechnique
  onPress: () => void
  isFavorite?: boolean
  onToggleFavorite?: () => void
}

export const BreatheTechniqueCard: React.FC<Props> = ({
  technique,
  onPress,
  isFavorite = false,
  onToggleFavorite,
}) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
    <ImageBackground source={technique.image} style={styles.image} resizeMode="cover">
      <LinearGradient
        colors={['transparent', 'rgba(13, 148, 136, 0.35)', 'rgba(21, 34, 56, 0.9)']}
        locations={[0, 0.35, 1]}
        style={styles.overlay}
      >
        {onToggleFavorite ? (
          <MeditoFavoriteButton
            isFavorite={isFavorite}
            onPress={onToggleFavorite}
            style={styles.heart}
          />
        ) : null}
        <View style={styles.timingBadge}>
          <Text style={styles.timingText}>{technique.timingLabel}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {technique.name}
        </Text>
        <Text style={styles.benefit} numberOfLines={1}>
          {technique.benefit}
        </Text>
        <Text style={styles.useWhen} numberOfLines={2}>
          {technique.useWhen}
        </Text>
      </LinearGradient>
    </ImageBackground>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  card: {
    width: 200,
    height: 148,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  image: { width: '100%', height: '100%' },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
  },
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  timingBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: YogaTheme.radius.pill,
    marginBottom: 8,
  },
  timingText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  benefit: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  useWhen: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11,
    lineHeight: 15,
  },
})
