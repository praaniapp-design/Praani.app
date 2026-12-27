import React from 'react'
import { usePalette, useTone } from './tone'
import { Platform, StyleSheet, View, ViewStyle, StyleProp } from 'react-native'

/** Frosted control surface: translucent surface, hairline border, blur on web. */
export function Glass({
  children,
  style,
  radius = 999,
}: {
  children?: React.ReactNode
  style?: StyleProp<ViewStyle>
  radius?: number
}) {
  const C = usePalette()
  const night = useTone() === 'night'
  return (
    <View
      style={[
        s.base,
        {
          borderRadius: radius,
          borderColor: C.border,
          backgroundColor: night ? 'rgba(20,35,29,0.62)' : 'rgba(255,255,255,0.78)',
        },
        Platform.OS === 'web'
          ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as object)
          : null,
        style,
      ]}
    >
      {children}
    </View>
  )
}

const s = StyleSheet.create({
  base: {
    borderWidth: 1,
    overflow: 'hidden',
  },
})
