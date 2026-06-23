import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { EditorialCollection } from '../../data/yoga/editorial-collections'
import { getYogaCourseCover } from '../../data/yoga-data'
import { YOGA_IMAGES } from '../../data/yoga-images'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  collections: EditorialCollection[]
  onPressCollection: (id: string) => void
}

const IMAGE_HEIGHT = 100

export const YogaCollectionGrid: React.FC<Props> = ({ collections, onPressCollection }) => {
  const visible = collections.slice(0, 6)

  return (
    <View style={styles.grid}>
      {visible.map((col) => {
        const cover = getYogaCourseCover(col.representativeCourseId) ?? YOGA_IMAGES.hubHero

        return (
          <TouchableOpacity
            key={col.id}
            onPress={() => onPressCollection(col.id)}
            activeOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={col.title}
            style={styles.cellPressable}
          >
            <View style={[styles.cell, YogaTheme.shadows.card]}>
              <View style={styles.imageWrap}>
                <Image source={cover} style={styles.image} resizeMode="cover" />
              </View>
              <View style={styles.body}>
                <Text style={styles.title} numberOfLines={1}>
                  {col.title}
                </Text>
                <Text style={styles.sub} numberOfLines={1}>
                  {col.subtitle}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: YogaTheme.spacing.lg,
    gap: 12,
  },
  cellPressable: {
    width: '47%',
    ...(Platform.OS === 'web' ? ({ display: 'flex', flexDirection: 'column' } as const) : null),
  },
  cell: {
    width: '100%',
    flexDirection: 'column',
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  imageWrap: {
    width: '100%',
    height: IMAGE_HEIGHT,
    overflow: 'hidden',
    backgroundColor: YogaTheme.surfaceMuted,
  },
  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
    ...(Platform.OS === 'web' ? ({ objectFit: 'cover' as const } as const) : null),
  },
  body: {
    padding: 12,
    backgroundColor: YogaTheme.cardBackground,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: YogaTheme.textPrimary,
    marginBottom: 2,
  },
  sub: {
    fontSize: 11,
    color: YogaTheme.textSecondary,
  },
})
