import React from 'react'
import { View, StyleSheet, Animated } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'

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
    <Animated.View style={[styles.fill, { flex: progress, backgroundColor: color }]} />
    <View style={{ flex: 1 - progress }} />
  </View>
)

const styles = StyleSheet.create({
  track: {
    height: 3,
    flexDirection: 'row',
    backgroundColor: 'rgba(26, 43, 37, 0.12)',
    borderRadius: 2,
  },
  fill: { borderRadius: 2 },
})
