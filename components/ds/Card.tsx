import React from 'react'
import { Platform, StyleSheet, View, ViewProps } from 'react-native'
import Theme from '../../constants/theme'
import { PressScale } from './Pressable'

const C = Theme.color

/** Radius 24, 1px hairline at ~8% mint, subtle inner gradient, no heavy shadow. */
export function Card({
  style,
  onPress,
  accessibilityLabel,
  testID,
  children,
  ...rest
}: ViewProps & { onPress?: () => void; accessibilityLabel?: string }) {
  const body = (
    <View style={[s.card, Platform.OS === 'web' ? (s.web as object) : null, style]} {...rest}>
      {children}
    </View>
  )
  if (!onPress) return body
  return (
    <PressScale onPress={onPress} accessibilityLabel={accessibilityLabel} testID={testID}>
      {body}
    </PressScale>
  )
}

const s = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.08)',
    backgroundColor: C.surface,
    padding: 24,
    overflow: 'hidden',
  },
  web: {
    backgroundImage: 'linear-gradient(180deg,rgba(238,243,238,0.035) 0%,rgba(238,243,238,0) 60%)',
  } as object,
})
