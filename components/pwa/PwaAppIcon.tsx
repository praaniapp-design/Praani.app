import React from 'react'
import { Image, Platform, StyleSheet, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { AppConfig } from '../../constants/AppConfig'

const ICON_URI = '/icons/apple-touch-icon.png'

type Props = {
  size?: number
  style?: StyleProp<ViewStyle>
}

export function PwaAppIcon({ size = 44, style }: Props) {
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size * 0.22 }, style]}>
      <Image
        source={{ uri: ICON_URI }}
        style={{ width: size, height: size, borderRadius: size * 0.22 }}
        accessibilityLabel={AppConfig.appName}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#F4FAF7',
    ...Platform.select({
      web: { boxShadow: '0 1px 2px rgba(26, 43, 37, 0.08)' },
      default: {},
    }),
  },
})
