import React from 'react'
import { FlatList, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import type { Meditation } from '../../data/meditations'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  items: Meditation[]
  onPressItem: (item: Meditation) => void
}

const CARD_WIDTH = 200
const CARD_HEIGHT = 140

export const MeditoLegacyPopularCarousel: React.FC<Props> = ({ items, onPressItem }) => {
  if (items.length === 0) return null

  return (
    <FlatList
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => onPressItem(item)} activeOpacity={0.9}>
          <ImageBackground source={item.image} style={styles.image} resizeMode="cover">
            <LinearGradient
              colors={['transparent', 'rgba(21, 34, 56, 0.85)']}
              style={styles.overlay}
            >
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {item.subtitle} · {item.time} min
              </Text>
            </LinearGradient>
          </ImageBackground>
        </TouchableOpacity>
      )}
    />
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: YogaTheme.spacing.lg, paddingBottom: 4 },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    marginRight: 12,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  image: { width: '100%', height: '100%' },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
  },
  title: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  meta: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
  },
})
