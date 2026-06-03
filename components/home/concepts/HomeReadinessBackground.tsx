import { LinearGradient } from 'expo-linear-gradient'
import React, { useMemo } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import AppTheme from '../../../constants/AppTheme'
import type { DayPhase } from '../../../utils/homeTheme'

type Props = {
  phase: DayPhase
}

type PhaseStyle = {
  base: readonly [string, string, string]
  orbPrimary: string
  orbSecondary: string
  mesh: readonly [string, string]
}

const PHASE_STYLES: Record<DayPhase, PhaseStyle> = {
  morning: {
    base: ['#FFFCF8', '#FDF6EE', '#F5F0EB'],
    orbPrimary: 'rgba(212, 149, 43, 0.14)',
    orbSecondary: 'rgba(26, 107, 74, 0.08)',
    mesh: ['rgba(255, 200, 120, 0.12)', 'transparent'],
  },
  afternoon: {
    base: ['#FDFCFA', '#F8F6F2', '#F0F4F3'],
    orbPrimary: 'rgba(13, 148, 136, 0.11)',
    orbSecondary: 'rgba(91, 79, 207, 0.06)',
    mesh: ['rgba(13, 148, 136, 0.08)', 'transparent'],
  },
  evening: {
    base: ['#FBFAF9', '#F6F4F8', '#F0EEF5'],
    orbPrimary: 'rgba(91, 79, 207, 0.1)',
    orbSecondary: 'rgba(26, 107, 74, 0.07)',
    mesh: ['rgba(123, 94, 167, 0.09)', 'transparent'],
  },
  night: {
    base: ['#F8F7F6', '#F2F1F4', '#EBE9EE'],
    orbPrimary: 'rgba(28, 25, 23, 0.06)',
    orbSecondary: 'rgba(13, 148, 136, 0.08)',
    mesh: ['rgba(30, 27, 75, 0.1)', 'transparent'],
  },
}

/**
 * Layered ambient canvas for Readiness home — soft mesh, orbs, faint arc.
 * Stays light and professional (desk-friendly), not decorative clutter.
 */
export function HomeReadinessBackground({ phase }: Props): React.ReactElement {
  const style = useMemo(() => PHASE_STYLES[phase], [phase])
  const { width } = useWindowDimensions()
  const arcCx = width / 2

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[...style.base]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={[styles.orb, styles.orbTopRight, { backgroundColor: style.orbPrimary }]} />
      <View style={[styles.orb, styles.orbBottomLeft, { backgroundColor: style.orbSecondary }]} />
      <View
        style={[styles.orb, styles.orbMid, { backgroundColor: style.orbPrimary, opacity: 0.5 }]}
      />

      <LinearGradient
        colors={[...style.mesh]}
        style={styles.meshTop}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.6 }}
      />

      <View style={styles.arcWrap}>
        <Svg width="100%" height={220} style={styles.arcSvg} preserveAspectRatio="none">
          <Defs>
            <RadialGradient id="arcGlow" cx="50%" cy="0%" rx="70%" ry="100%">
              <Stop offset="0%" stopColor={AppTheme.colors.modality.breathe} stopOpacity="0.07" />
              <Stop offset="100%" stopColor={AppTheme.colors.modality.breathe} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={arcCx} cy={-40} r={180} fill="url(#arcGlow)" />
        </Svg>
      </View>

      <LinearGradient
        colors={['transparent', 'rgba(253, 250, 246, 0.85)']}
        style={styles.bottomFade}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbTopRight: {
    width: 280,
    height: 280,
    top: -80,
    right: -100,
  },
  orbBottomLeft: {
    width: 240,
    height: 240,
    bottom: 120,
    left: -90,
  },
  orbMid: {
    width: 160,
    height: 160,
    top: '38%',
    right: -40,
  },
  meshTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  arcWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
    overflow: 'hidden',
  },
  arcSvg: {
    width: '100%',
  },
  bottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
  },
})
