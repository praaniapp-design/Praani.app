import React from 'react'
import { View, StyleSheet, Animated } from 'react-native'
import YogaTheme from '../../constants/night/YogaTheme'

interface Props {
  progress: number
  color?: string
  marginBottom?: number
}

export const SessionProgressBar: React.FC<Props> = ({
  progress,
  color = YogaTheme.accent,
  marginBottom = 0,
}) => (
  <View style={[styles.track, marginBottom > 0 && { marginBottom }]}>
    <Animated.View
      style={[styles.fill, { flex: Math.max(progress, 0.001), backgroundColor: color }]}
    />
    <View style={{ flex: Math.max(1 - progress, 0.001) }} />
  </View>
)

const styles = StyleSheet.create({
  track: {
    height: 4,
    flexDirection: 'row',
    backgroundColor: 'rgba(220,235,225,0.14)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: { borderRadius: 999 },
})
