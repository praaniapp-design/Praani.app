import React from 'react'
import { Platform, StyleSheet, View, ViewProps } from 'react-native'
import { PressScale } from './Pressable'
import { usePalette, useTone } from './tone'

/** Radius 24, hairline edge, a soft lift by day and a faint inner gradient by night. */
export function Card({
  style,
  onPress,
  accessibilityLabel,
  testID,
  children,
  ...rest
}: ViewProps & { onPress?: () => void; accessibilityLabel?: string }) {
  const C = usePalette()
  const night = useTone() === 'night'
  const body = (
    <View
      testID={onPress ? undefined : testID}
      style={[
        s.card,
        { backgroundColor: C.surface, borderColor: C.hairline },
        Platform.OS === 'web' ? ((night ? s.web : s.lift) as object) : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  )
  if (!onPress) {
    return body
  }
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
    padding: 24,
    overflow: 'hidden',
  },
  web: {
    backgroundImage: 'linear-gradient(180deg,rgba(238,243,238,0.035) 0%,rgba(238,243,238,0) 60%)',
  } as object,
  lift: { boxShadow: '0 1px 2px rgba(16,48,36,.05), 0 6px 20px rgba(16,48,36,.05)' } as object,
})
