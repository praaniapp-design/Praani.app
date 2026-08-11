import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { habitColorSoft } from '../../constants/HabitTheme'
import { Icon } from '../ui/Icon'

type Props = {
  name: string
  color: string
  size?: number
  muted?: boolean
}

/** Soft radial icon well with colored glow — Meta/Google style accent blob. */
export function HabitIconWell({
  name,
  color,
  size = 48,
  muted = false,
}: Props): React.ReactElement {
  const iconSize = Math.round(size * 0.42)
  const radius = Math.round(size * 0.36)

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: radius }]}>
      <LinearGradient
        colors={[habitColorSoft(color, muted ? '18' : '38'), habitColorSoft(color, muted ? '08' : '12')]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      <View
        style={[
          styles.ring,
          {
            borderRadius: radius,
            borderColor: muted ? 'rgba(255,255,255,0.06)' : habitColorSoft(color, '55'),
          },
        ]}
      />
      <Icon name={name} size={iconSize} color={muted ? 'rgba(255,255,255,0.35)' : color} />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ring: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
  },
})
