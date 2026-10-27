import React, { useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { RESET_PALETTE as P, FONT } from '../../theme/resetPalette'

export function Pill({
  label,
  onPress,
  strong,
  testID,
}: {
  label: string
  onPress: () => void
  strong?: boolean
  testID?: string
}) {
  const [hover, setHover] = useState(false)
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        s.pill,
        strong && s.strong,
        (hover || pressed) && s.hover,
        { transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}
    >
      <Text style={[s.t, strong && { color: P.btnInk }]}>{label}</Text>
    </Pressable>
  )
}

const s = StyleSheet.create({
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 40,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.22)',
    backgroundColor: 'rgba(255,255,255,.045)',
    justifyContent: 'center',
  },
  strong: { backgroundColor: P.btn1, borderColor: 'rgba(255,255,255,.18)' },
  hover: { backgroundColor: 'rgba(255,255,255,.10)', borderColor: 'rgba(225,236,226,.38)' },
  t: { color: P.ink, fontFamily: FONT.ui, fontSize: 14, letterSpacing: -0.05 },
})
