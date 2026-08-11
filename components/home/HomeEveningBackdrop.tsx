import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useState } from 'react'
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import type { DayPhase } from '../../utils/homeTheme'

type Props = {
  phase?: DayPhase
}

/**
 * Premium ambient canvas — mesh gradients + aurora blobs (2026 wellness aesthetic).
 * Background only; all foreground UI stays unchanged.
 */

type AuroraSpec = {
  color: string
  opacity: number
  size: number
  top?: number
  left?: number
  right?: number
  bottom?: number
  blur?: number
}

type PhaseTheme = {
  base: [string, string, string, string]
  baseLocations: [number, number, number, number]
  meshA: { colors: [string, string, string]; start: { x: number; y: number }; end: { x: number; y: number } }
  meshB: { colors: [string, string, string]; start: { x: number; y: number }; end: { x: number; y: number } }
  auroras: AuroraSpec[]
  vignette: [string, string, string]
  shimmer: string
}

const PHASE_THEMES: Record<DayPhase, PhaseTheme> = {
  morning: {
    base: ['#0C0A08', '#1A1208', '#2A1A0A', '#0F0C08'],
    baseLocations: [0, 0.35, 0.72, 1],
    meshA: {
      colors: ['rgba(245, 158, 11, 0.42)', 'rgba(251, 146, 60, 0.12)', 'transparent'],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 0.65 },
    },
    meshB: {
      colors: ['transparent', 'rgba(251, 191, 36, 0.18)', 'rgba(180, 83, 9, 0.08)'],
      start: { x: 0.2, y: 0 },
      end: { x: 0.9, y: 1 },
    },
    auroras: [
      { color: '#F59E0B', opacity: 0.55, size: 340, top: -120, left: -100, blur: 80 },
      { color: '#FB923C', opacity: 0.35, size: 280, top: -60, right: -90, blur: 70 },
      { color: '#FDE68A', opacity: 0.2, size: 420, bottom: -180, left: 40, blur: 90 },
    ],
    vignette: ['transparent', 'rgba(8, 6, 4, 0.35)', 'rgba(6, 5, 4, 0.88)'],
    shimmer: 'rgba(255, 237, 213, 0.06)',
  },
  afternoon: {
    base: ['#040812', '#071428', '#0C2342', '#061018'],
    baseLocations: [0, 0.32, 0.68, 1],
    meshA: {
      colors: ['rgba(14, 165, 233, 0.38)', 'rgba(92, 225, 230, 0.14)', 'transparent'],
      start: { x: 0, y: 0.1 },
      end: { x: 0.85, y: 0.75 },
    },
    meshB: {
      colors: ['transparent', 'rgba(99, 102, 241, 0.22)', 'rgba(6, 182, 212, 0.1)'],
      start: { x: 0.15, y: 0.35 },
      end: { x: 1, y: 1 },
    },
    auroras: [
      { color: '#22D3EE', opacity: 0.5, size: 380, top: -130, left: -110, blur: 85 },
      { color: '#3B82F6', opacity: 0.38, size: 300, top: -40, right: -100, blur: 75 },
      { color: '#6366F1', opacity: 0.28, size: 460, bottom: -200, left: -80, blur: 95 },
      { color: '#5CE1E6', opacity: 0.18, size: 220, top: 320, right: -60, blur: 60 },
    ],
    vignette: ['transparent', 'rgba(4, 8, 18, 0.4)', 'rgba(2, 6, 14, 0.92)'],
    shimmer: 'rgba(186, 230, 253, 0.07)',
  },
  evening: {
    base: ['#060612', '#0E0E24', '#1A1538', '#0A0818'],
    baseLocations: [0, 0.38, 0.7, 1],
    meshA: {
      colors: ['rgba(167, 139, 250, 0.4)', 'rgba(92, 225, 230, 0.16)', 'transparent'],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 0.7 },
    },
    meshB: {
      colors: ['transparent', 'rgba(124, 58, 237, 0.24)', 'rgba(45, 212, 191, 0.08)'],
      start: { x: 0.1, y: 0.2 },
      end: { x: 0.95, y: 1 },
    },
    auroras: [
      { color: '#A78BFA', opacity: 0.52, size: 360, top: -110, left: -90, blur: 82 },
      { color: '#5CE1E6', opacity: 0.32, size: 290, top: -50, right: -85, blur: 72 },
      { color: '#7C3AED', opacity: 0.26, size: 440, bottom: -190, left: -70, blur: 92 },
    ],
    vignette: ['transparent', 'rgba(8, 6, 20, 0.42)', 'rgba(4, 4, 14, 0.94)'],
    shimmer: 'rgba(196, 181, 253, 0.06)',
  },
  night: {
    base: ['#030308', '#060612', '#0E0A1E', '#04040C'],
    baseLocations: [0, 0.4, 0.75, 1],
    meshA: {
      colors: ['rgba(67, 56, 202, 0.32)', 'rgba(109, 40, 217, 0.12)', 'transparent'],
      start: { x: 0, y: 0 },
      end: { x: 0.9, y: 0.6 },
    },
    meshB: {
      colors: ['transparent', 'rgba(49, 46, 129, 0.2)', 'rgba(30, 27, 75, 0.15)'],
      start: { x: 0.2, y: 0.3 },
      end: { x: 1, y: 1 },
    },
    auroras: [
      { color: '#4338CA', opacity: 0.4, size: 320, top: -100, left: -80, blur: 78 },
      { color: '#312E81', opacity: 0.3, size: 260, top: -45, right: -75, blur: 68 },
      { color: '#6D28D9', opacity: 0.18, size: 400, bottom: -170, left: -60, blur: 88 },
    ],
    vignette: ['transparent', 'rgba(2, 2, 10, 0.5)', 'rgba(1, 1, 6, 0.96)'],
    shimmer: 'rgba(129, 140, 248, 0.05)',
  },
}

const DRIFT_MS = 14000

type DriftValues = {
  x: SharedValue<number>
  y: SharedValue<number>
  scale: SharedValue<number>
}

function AuroraBlob({
  spec,
  drift,
  reduceMotion,
}: {
  spec: AuroraSpec
  drift: DriftValues
  reduceMotion: boolean
}) {
  const positionStyle = {
    width: spec.size,
    height: spec.size,
    ...(spec.top != null ? { top: spec.top } : {}),
    ...(spec.left != null ? { left: spec.left } : {}),
    ...(spec.right != null ? { right: spec.right } : {}),
    ...(spec.bottom != null ? { bottom: spec.bottom } : {}),
  }

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: reduceMotion ? 0 : drift.x.value },
      { translateY: reduceMotion ? 0 : drift.y.value },
      { scale: reduceMotion ? 1 : drift.scale.value },
    ],
  }))

  if (Platform.OS === 'web') {
    return (
      <Animated.View style={[styles.auroraWrap, positionStyle, animStyle]}>
        <View
          style={[
            styles.auroraBlob,
            {
              width: spec.size,
              height: spec.size,
              borderRadius: spec.size / 2,
              backgroundColor: spec.color,
              opacity: spec.opacity,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ...(Platform.OS === 'web'
                ? ({ filter: `blur(${spec.blur ?? 70}px)` } as any)
                : {}),
            },
          ]}
        />
      </Animated.View>
    )
  }

  if (Platform.OS === 'ios') {
    return (
      <Animated.View style={[styles.auroraWrap, positionStyle, animStyle]}>
        <View
          style={[
            styles.auroraBlob,
            {
              width: spec.size,
              height: spec.size,
              borderRadius: spec.size / 2,
              backgroundColor: spec.color,
              opacity: spec.opacity * 0.85,
            },
          ]}
        />
        <BlurView
          intensity={Math.min(100, (spec.blur ?? 70) * 0.55)}
          tint="dark"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: spec.size / 2, overflow: 'hidden' },
          ]}
        />
      </Animated.View>
    )
  }

  return (
    <Animated.View style={[styles.auroraWrap, positionStyle, animStyle]}>
      {[1, 0.72, 0.48].map((mult, i) => (
        <View
          key={i}
          style={[
            styles.auroraBlob,
            {
              width: spec.size * mult,
              height: spec.size * mult,
              borderRadius: (spec.size * mult) / 2,
              backgroundColor: spec.color,
              opacity: spec.opacity * (0.35 / (i + 1)),
              alignSelf: 'center',
              marginTop: (spec.size * (1 - mult)) / 2,
            },
          ]}
        />
      ))}
    </Animated.View>
  )
}

function startDrift(
  x: SharedValue<number>,
  y: SharedValue<number>,
  scale: SharedValue<number>,
  seed: number,
  reduceMotion: boolean
) {
  if (reduceMotion) {
    x.value = 0
    y.value = 0
    scale.value = 1
    return
  }
  const dur = DRIFT_MS + seed * 2200
  const xAmp = 12 + seed * 6
  const yAmp = 16 + seed * 8
  x.value = withRepeat(
    withSequence(
      withTiming(xAmp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      withTiming(-xAmp * 0.7, { duration: dur * 1.05, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: dur * 0.95, easing: Easing.inOut(Easing.sin) })
    ),
    -1,
    false
  )
  y.value = withRepeat(
    withSequence(
      withTiming(-yAmp, { duration: dur * 1.08, easing: Easing.inOut(Easing.sin) }),
      withTiming(yAmp * 0.6, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: dur * 0.92, easing: Easing.inOut(Easing.sin) })
    ),
    -1,
    false
  )
  if (seed === 0) {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: dur * 1.2, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.96, { duration: dur * 1.2, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    )
  } else {
    scale.value = 1
  }
}

export function HomeEveningBackdrop({ phase = 'evening' }: Props): React.ReactElement {
  const theme = PHASE_THEMES[phase]
  const [reduceMotion, setReduceMotion] = useState(false)

  const drifts: DriftValues[] = [
    { x: useSharedValue(0), y: useSharedValue(0), scale: useSharedValue(1) },
    { x: useSharedValue(0), y: useSharedValue(0), scale: useSharedValue(1) },
    { x: useSharedValue(0), y: useSharedValue(0), scale: useSharedValue(1) },
    { x: useSharedValue(0), y: useSharedValue(0), scale: useSharedValue(1) },
  ]

  useEffect(() => {
    let cancelled = false
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (!cancelled) setReduceMotion(enabled)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    drifts.forEach((d, i) => startDrift(d.x, d.y, d.scale, i, reduceMotion))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- drift refs are stable shared values
  }, [reduceMotion, phase])

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Layer 1 — deep base mesh */}
      <LinearGradient
        colors={theme.base}
        locations={theme.baseLocations}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 2 — diagonal colour mesh A */}
      <LinearGradient
        colors={theme.meshA.colors}
        start={theme.meshA.start}
        end={theme.meshA.end}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 3 — diagonal colour mesh B */}
      <LinearGradient
        colors={theme.meshB.colors}
        start={theme.meshB.start}
        end={theme.meshB.end}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 4 — aurora blobs (soft, drifting) */}
      {theme.auroras.map((spec, i) => (
        <AuroraBlob
          key={`${phase}-aurora-${i}`}
          spec={spec}
          drift={drifts[i] ?? drifts[0]}
          reduceMotion={reduceMotion}
        />
      ))}

      {/* Layer 5 — top light leak */}
      <LinearGradient
        colors={[theme.shimmer, 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.35 }}
        style={styles.topShimmer}
      />

      {/* Layer 6 — edge vignette for depth */}
      <LinearGradient
        colors={theme.vignette}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 7 — subtle film grain (CSS noise on web) */}
      {Platform.OS === 'web' ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ({
              opacity: 0.035,
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
              backgroundRepeat: 'repeat',
              backgroundSize: '128px 128px',
            } as any),
          ]}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  auroraWrap: {
    position: 'absolute',
    overflow: 'hidden',
  },
  auroraBlob: {
    position: 'absolute',
  },
  topShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '42%',
  },
})
