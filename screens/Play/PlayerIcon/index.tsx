import * as React from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { useThemeColor } from '../../../components/Themed'

type IconName = 'replay-10' | 'pause-circle-filled' | 'play-circle-filled' | 'forward-10'

function glyphFor(name: IconName): string {
  switch (name) {
    case 'replay-10':
      return '↺10'
    case 'forward-10':
      return '10↻'
    case 'pause-circle-filled':
      return '⏸'
    default:
      return '▶'
  }
}

function PlayerIcon(props: { name: IconName; color?: string; size?: number; onPress: () => void }) {
  const { name, color, onPress } = props
  const primary = color ?? useThemeColor({}, 'primary')
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.pressable}>
      <Text style={[styles.playerIcon, { color: primary }]}>{glyphFor(name)}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pressable: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerIcon: {
    marginBottom: -3,
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 34,
  },
})

export default PlayerIcon
