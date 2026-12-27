import React from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { Text } from '../ds'

/** Quiet text back link with a 44px tap target. */
export function BackLink({ label = 'Back', onPress }: { label?: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Back"
      style={s.back}
      hitSlop={8}
    >
      <Text variant="caption" tone="secondary">
        ‹ {label}
      </Text>
    </Pressable>
  )
}
const s = StyleSheet.create({
  back: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignSelf: 'flex-start' },
})
