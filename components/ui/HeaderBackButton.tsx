import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { StyleSheet, TouchableOpacity, ViewStyle } from 'react-native'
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
      <Ionicons name="chevron-back" size={24} color={color} />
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
})
