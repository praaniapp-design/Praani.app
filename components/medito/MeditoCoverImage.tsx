import React from 'react'
import { Image, StyleSheet, View } from 'react-native'
import type { ImageStyle, StyleProp } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import { resolveMeditoImageUrl } from '../../services/medito/meditoImages'

type Props = {
  url: string | null | undefined
  style?: StyleProp<ImageStyle>
}

export const MeditoCoverImage: React.FC<Props> = ({ url, style }) => {
  const resolved = resolveMeditoImageUrl(url)
  if (!resolved) {
    return <View style={[styles.placeholder, style]} />
  }
  return <Image source={{ uri: resolved }} style={[styles.image, style]} />
}

const styles = StyleSheet.create({
  image: { backgroundColor: YogaTheme.border },
  placeholder: { backgroundColor: YogaTheme.borderLight },
})
