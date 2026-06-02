import React from 'react'
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  onPress: () => void
  color?: string
  style?: ViewStyle
  accessibilityLabel?: string
}

const HIT = 44

export function HeaderBackButton({
  onPress,
  color = YogaTheme.text,
  style,
  accessibilityLabel = 'Go back',
}: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.btn, style]}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={[styles.chevron, { color }]}>{'‹'}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    width: HIT,
    height: HIT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: {
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 30,
    marginTop: -2,
  },
})
