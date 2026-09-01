import React, { useMemo } from 'react'
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import type { MainStackParamList } from '../../types'
import type { MeditoFavoriteItem } from '../../types/medito'
import { MeditoCoverImage } from './MeditoCoverImage'
import { resolveEssentialsCover } from '../../data/listenEssentialsCovers'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { navigateMeditoContent } from '../../utils/meditoNavigationHandler'
import { Image } from 'react-native'

const BREATHE_IMAGE = require('../../assets/images/meditate5.jpg')
const IMAGE_HEIGHT = 128

type Props = {
  items: MeditoFavoriteItem[]
  navigation: StackNavigationProp<MainStackParamList>
  onPressItem?: (item: MeditoFavoriteItem) => void
}

function localCoverForFavorite(item: MeditoFavoriteItem): ImageSourcePropType | null {
  if (item.localImageKey === 'breathe' || item.type === 'breathe') {
    return BREATHE_IMAGE
  }
  if (item.type === 'essentials-track') {
    return resolveEssentialsCover(item.id)
  }
  return null
}

function FavoriteCover({
  item,
  local,
}: {
  item: MeditoFavoriteItem
  local: ImageSourcePropType | null
}): React.ReactElement {
  if (local) {
    return (
      <Image
        source={local}
        style={styles.image}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
    )
  }
  if (item.coverUrl) {
    return <MeditoCoverImage url={item.coverUrl} style={styles.image} />
  }
  return (
    <Image
      source={resolveEssentialsCover(item.id)}
      style={styles.image}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
  )
}

export const MeditoFavoritesCarousel: React.FC<Props> = ({ items, navigation, onPressItem }) => {
  const covers = useMemo(() => {
    const out: (ImageSourcePropType | null)[] = []
    let prevKey = ''
    const keyOf = (src: ImageSourcePropType | null) => {
      if (src == null) {
        return ''
      }
      if (typeof src === 'number') {
        return `n:${src}`
      }
      return JSON.stringify(src)
    }
    for (const item of items) {
      let cover = localCoverForFavorite(item)
      let key = keyOf(cover)
      if (cover && key && key === prevKey && item.type === 'essentials-track') {
        cover = resolveEssentialsCover(`${item.id}-alt`)
        key = keyOf(cover)
      }
      out.push(cover)
      prevKey = key
    }
    return out
  }, [items])

  if (items.length === 0) {
    return null
  }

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
      renderItem={({ item, index }) => (
        <TouchableOpacity style={styles.card} onPress={() => onPress(item)} activeOpacity={0.9}>
          <FavoriteCover item={item} local={covers[index]} />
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
      )}
    />
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: PraaniTheme.spacing.lg },
  card: {
    width: 200,
    borderRadius: PraaniTheme.radius.button,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  image: { width: '100%', height: IMAGE_HEIGHT },
  info: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    color: HomeStudioTheme.textPrimary,
    fontSize: 15,
    letterSpacing: -0.3,
    lineHeight: 19,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    color: HomeStudioTheme.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
})
