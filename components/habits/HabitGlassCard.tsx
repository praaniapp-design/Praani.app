import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { HabitTheme } from '../../constants/HabitTheme'

type Props = {
  children: React.ReactNode
  style?: StyleProp<ViewStyle>
  accentEdge?: boolean
}

/** Soft elevated glass panel used across Habits screens. */
export function HabitGlassCard({ children, style, accentEdge }: Props): React.ReactElement {
  return (
    <LinearGradient
      colors={[...HabitTheme.gradientCard]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, accentEdge && styles.accentEdge, style]}
    >
      {accentEdge ? <View style={styles.edge} pointerEvents="none" /> : null}
      {children}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#EEF3EE',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  accentEdge: {
    borderColor: HabitTheme.cardBorderStrong,
  },
  edge: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 3,
    borderRadius: 2,
    backgroundColor: HabitTheme.accent,
    opacity: 0.7,
  },
})
