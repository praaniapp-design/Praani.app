import React from 'react'
import { View, StyleSheet, Animated } from 'react-native'

interface Props {
  progress: number
  color?: string
  marginBottom?: number
}

export const SessionProgressBar: React.FC<Props> = ({
  progress,
  color = '#6366F1',
  marginBottom = 0,
}) => (
  <View style={[styles.track, marginBottom > 0 && { marginBottom }]}>
    <Animated.View style={[styles.fill, { flex: progress, backgroundColor: color }]} />
    <View style={{ flex: 1 - progress }} />
  </View>
)

const styles = StyleSheet.create({
  track: { height: 3, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 2 },
  fill: { borderRadius: 2 },
})
