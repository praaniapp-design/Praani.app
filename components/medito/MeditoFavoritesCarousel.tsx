import React from 'react'
import { FlatList, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import YogaTheme from '../../constants/YogaTheme'
import type { MainStackParamList } from '../../types'
import type { MeditoFavoriteItem } from '../../types/medito'
import { MeditoCoverImage } from './MeditoCoverImage'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { navigateMeditoContent } from '../../utils/meditoNavigationHandler'

const BREATHE_IMAGE = require('../../assets/images/meditate2.jpg')

type Props = {
  items: MeditoFavoriteItem[]
  navigation: StackNavigationProp<MainStackParamList>
  onPressItem?: (item: MeditoFavoriteItem) => void
}

export const MeditoFavoritesCarousel: React.FC<Props> = ({ items, navigation, onPressItem }) => {
  if (items.length === 0) return null

  const onPress = (item: MeditoFavoriteItem) => {
    if (onPressItem) {
      onPressItem(item)
      return
    }
    if (item.type === 'breathe') {
      navigation.navigate('BreathingScreen')
      return
    }
    navigateMeditoContent(navigation, item.type, item.path ?? null, item.id)
  }

  return (
    <FlatList
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      data={items}
      keyExtractor={(item) => `${item.type}-${item.id}`}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => onPress(item)} activeOpacity={0.9}>
          {item.localImageKey === 'breathe' ? (
            <ImageBackground source={BREATHE_IMAGE} style={styles.image} resizeMode="cover">
              <View style={styles.overlay}>
                <Text style={styles.title}>{displaySessionTitle(item.title)}</Text>
                {item.subtitle ? (
                  <Text style={styles.subtitle}>{displaySessionTitle(item.subtitle)}</Text>
                ) : null}
              </View>
            </ImageBackground>
          ) : item.coverUrl ? (
            <>
              <MeditoCoverImage url={item.coverUrl} style={styles.image} />
              <View style={styles.overlay}>
                <Text style={styles.title}>{displaySessionTitle(item.title)}</Text>
                {item.subtitle ? (
                  <Text style={styles.subtitle}>{displaySessionTitle(item.subtitle)}</Text>
                ) : null}
              </View>
            </>
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Text style={styles.title}>{displaySessionTitle(item.title)}</Text>
            </View>
          )}
        </TouchableOpacity>
      )}
    />
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: YogaTheme.spacing.lg, gap: 12 },
  card: {
    width: 200,
    height: 140,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  image: { width: '100%', height: '100%' },
  placeholder: {
    backgroundColor: YogaTheme.accentSoft,
    justifyContent: 'flex-end',
    padding: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(21, 34, 56, 0.4)',
    justifyContent: 'flex-end',
    padding: 12,
  },
  title: { color: '#fff', fontSize: 16, fontWeight: '700' },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 },
})
