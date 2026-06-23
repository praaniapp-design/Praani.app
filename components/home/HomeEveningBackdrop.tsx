import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import type { DayPhase } from '../../utils/homeTheme'

type Props = {
  phase?: DayPhase
}

/**
 * Phase-aware ambient canvas.
 * Each time-of-day has a distinct colour temperature so the app
 * feels genuinely different at 7am vs 2pm vs 9pm.
 *
 * Morning   — warm amber/gold: sun rising, body warming up
 * Afternoon — cool steel-blue: focused, clear-headed
 * Evening   — deep violet/teal: winding down, transitioning
 * Night     — near-black indigo: quiet, restful, minimal
 */

type PhaseTheme = {
  gradient: [string, string, string]
  locations: [number, number, number]
  orbs: { color: string; opacity: number }[]
}

const PHASE_THEMES: Record<DayPhase, PhaseTheme> = {
  morning: {
    gradient: ['#1A0E06', '#2D1B0A', '#3D2812'],
    locations: [0, 0.4, 1],
    orbs: [
      { color: '#F59E0B', opacity: 0.22 }, // amber — top-left warm glow
      { color: '#FB923C', opacity: 0.16 }, // orange — top-right
      { color: '#FBBF24', opacity: 0.08 }, // gold — bottom centre
    ],
  },
  afternoon: {
    gradient: ['#080F1C', '#0D1929', '#142035'],
    locations: [0, 0.4, 1],
    orbs: [
      { color: '#3B82F6', opacity: 0.2 }, // blue — top-left
      { color: '#06B6D4', opacity: 0.14 }, // cyan — top-right
      { color: '#6366F1', opacity: 0.08 }, // indigo — bottom
    ],
  },
  evening: {
    gradient: ['#0F1020', '#14162B', '#2A1B3D'],
    locations: [0, 0.35, 1],
    orbs: [
      { color: '#A78BFA', opacity: 0.22 }, // violet — top-left
      { color: '#5CE1E6', opacity: 0.15 }, // teal — top-right
      { color: '#7C3AED', opacity: 0.1 }, // purple — bottom
    ],
  },
  night: {
    gradient: ['#04040E', '#080814', '#10091C'],
    locations: [0, 0.4, 1],
    orbs: [
      { color: '#312E81', opacity: 0.18 }, // dark indigo — top-left
      { color: '#1E1B4B', opacity: 0.12 }, // midnight blue — top-right
      { color: '#4C1D95', opacity: 0.06 }, // very faint purple — bottom
    ],
  },
}

export function HomeEveningBackdrop({ phase = 'evening' }: Props): React.ReactElement {
  const theme = PHASE_THEMES[phase]

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={theme.gradient}
        locations={theme.locations}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          styles.orb,
          styles.orb1,
          { backgroundColor: theme.orbs[0].color, opacity: theme.orbs[0].opacity },
        ]}
      />
      <View
        style={[
          styles.orb,
          styles.orb2,
          { backgroundColor: theme.orbs[1].color, opacity: theme.orbs[1].opacity },
        ]}
      />
      <View
        style={[
          styles.orb,
          styles.orb3,
          { backgroundColor: theme.orbs[2].color, opacity: theme.orbs[2].opacity },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    borderRadius: 9999,
  },
  orb1: {
    width: 240,
    height: 240,
    top: -70,
    left: -80,
  },
  orb2: {
    width: 200,
    height: 200,
    top: -50,
    right: -70,
  },
  orb3: {
    width: 320,
    height: 320,
    bottom: -140,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -160,
  },
})
