import React, { useMemo } from 'react'
import { FlatList, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import type { MainStackParamList } from '../../types'
import type { MeditoFavoriteItem } from '../../types/medito'
import { MeditoCoverImage } from './MeditoCoverImage'
import { resolveEssentialsCover } from '../../data/listenEssentialsCovers'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { navigateMeditoContent } from '../../utils/meditoNavigationHandler'

const BREATHE_IMAGE = require('../../assets/images/meditate5.jpg')

type Props = {
  items: MeditoFavoriteItem[]
  navigation: StackNavigationProp<MainStackParamList>
  onPressItem?: (item: MeditoFavoriteItem) => void
}

function localCoverForFavorite(item: MeditoFavoriteItem): ImageSourcePropType | null {
  if (item.localImageKey === 'breathe' || item.type === 'breathe') return BREATHE_IMAGE
  if (item.type === 'essentials-track') return resolveEssentialsCover(item.id)
  return null
}

export const MeditoFavoritesCarousel: React.FC<Props> = ({ items, navigation, onPressItem }) => {
  const covers = useMemo(() => {
    const out: (ImageSourcePropType | null)[] = []
    let prevKey = ''
    const keyOf = (src: ImageSourcePropType | null) => {
      if (src == null) return ''
      if (typeof src === 'number') return `n:${src}`
      return JSON.stringify(src)
    }
    for (const item of items) {
      let cover = localCoverForFavorite(item)
      let key = keyOf(cover)
      // Avoid identical local images sitting next to each other
      if (cover && key && key === prevKey && item.type === 'essentials-track') {
        cover = resolveEssentialsCover(`${item.id}-alt`)
        key = keyOf(cover)
      }
      out.push(cover)
      prevKey = key
    }
    return out
  }, [items])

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
      renderItem={({ item, index }) => {
        const local = covers[index]
        return (
          <TouchableOpacity style={styles.card} onPress={() => onPress(item)} activeOpacity={0.9}>
            {local ? (
              <ImageBackground source={local} style={styles.image} resizeMode="cover">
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
              <ImageBackground
                source={resolveEssentialsCover(item.id)}
                style={styles.image}
                resizeMode="cover"
              >
                <View style={styles.overlay}>
                  <Text style={styles.title}>{displaySessionTitle(item.title)}</Text>
                </View>
              </ImageBackground>
            )}
          </TouchableOpacity>
        )
      }}
    />
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: YogaTheme.spacing.lg },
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
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 20, 18, 0.4)',
    justifyContent: 'flex-end',
    padding: 12,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    color: '#FFFFFF',
    fontSize: 17,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 4,
  },
})
