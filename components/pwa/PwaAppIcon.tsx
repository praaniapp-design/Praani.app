import React from 'react'
import { Image, StyleSheet, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { AppConfig } from '../../constants/AppConfig'

const ICON = require('../../assets/images/icon.png')

type Props = {
  size?: number
  style?: StyleProp<ViewStyle>
}

/** Transparent Praani mark for install cards — no plate, no drop shadow. */
export function PwaAppIcon({ size = 44, style }: Props) {
  return (
    <View style={[styles.wrap, { width: size, height: size }, style]}>
      <Image
        source={ICON}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityLabel={AppConfig.appName}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'visible',
    backgroundColor: 'transparent',
  },
})
