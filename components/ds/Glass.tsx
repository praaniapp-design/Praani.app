import React from 'react'
import { Platform, StyleSheet, View, ViewStyle, StyleProp } from 'react-native'

/** Frosted control surface: translucent forest, hairline border, blur on web. */
export function Glass({
  children,
  style,
  radius = 999,
}: {
  children?: React.ReactNode
  style?: StyleProp<ViewStyle>
  radius?: number
}) {
  return (
    <View
      style={[
        s.base,
        { borderRadius: radius },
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
    backgroundColor: 'rgba(20,35,29,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(220,235,225,0.14)',
    overflow: 'hidden',
  },
})
