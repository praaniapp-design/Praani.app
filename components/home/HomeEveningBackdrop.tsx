import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useState } from 'react'
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import type { DayPhase } from '../../utils/homeTheme'

type Props = {
  phase?: DayPhase
}

/**
 * Signature ambient canvas for the Studio Home — a single cohesive teal-noir
 * identity that shifts warmth by time of day instead of changing hue entirely.
 *
 * Design intent (why each layer exists):
 *  1. Base mesh      — near-black foundation, deep enough that glass cards pop.
 *  2. Focal spotlight — one large, slow-breathing glow anchored behind the
 *                       hero so the eye always has a place to land first.
 *  3. Aurora drift    — secondary glows that keep the canvas alive without
 *                       competing with the spotlight.
 *  4. Stardust        — a scattering of soft twinkling points; the detail
 *                       that reads as "premium" instead of "flat gradient".
 *  5. Glass sheen     — a faint diagonal light streak, like light catching
 *                       polished glass — the signature high-end touch.
 *  6. Vignette + grain — cinematic edge falloff and texture so colours never
 *                        look plasticky on any screen.
 * Background only; all foreground UI is untouched.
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
  base: [string, string, string, string, string]
  baseLocations: [number, number, number, number, number]
  meshA: {
    colors: [string, string, string]
    start: { x: number; y: number }
    end: { x: number; y: number }
  }
  meshB: {
    colors: [string, string, string]
    start: { x: number; y: number }
    end: { x: number; y: number }
  }
  spotlight: { color: string; opacity: number }
  auroras: AuroraSpec[]
  vignette: [string, string, string]
  shimmer: string
  sheen: string
  starColor: string
}

/**
 * One brand identity — teal/cyan is the signature hue in every phase.
 * Only the undertone (warm amber whisper at dawn, violet hush at night)
 * shifts, so the app always feels like the same premium "place".
 */
const PHASE_THEMES: Record<DayPhase, PhaseTheme> = {
  morning: {
    base: ['#050506', '#08090D', '#0B0D14', '#0A0B10', '#050507'],
    baseLocations: [0, 0.24, 0.5, 0.76, 1],
    meshA: {
      colors: ['rgba(92, 225, 230, 0.15)', 'rgba(45, 212, 191, 0.05)', 'transparent'],
      start: { x: 0.08, y: 0 },
      end: { x: 0.85, y: 0.5 },
    },
    meshB: {
      colors: ['transparent', 'rgba(251, 191, 36, 0.08)', 'rgba(12, 10, 8, 0.5)'],
      start: { x: 0.25, y: 0.1 },
      end: { x: 1, y: 1 },
    },
    spotlight: { color: '#5CE1E6', opacity: 0.3 },
    auroras: [
      { color: '#F59E0B', opacity: 0.14, size: 300, top: -60, right: -110, blur: 85 },
      { color: '#2DD4BF', opacity: 0.16, size: 420, bottom: -220, left: -60, blur: 100 },
    ],
    vignette: ['transparent', 'rgba(3, 3, 5, 0.5)', 'rgba(1, 1, 2, 0.96)'],
    shimmer: 'rgba(92, 225, 230, 0.06)',
    sheen: 'rgba(255, 214, 153, 0.05)',
    starColor: '#FDE9C8',
  },
  afternoon: {
    base: ['#040507', '#06080D', '#080B12', '#07090F', '#040506'],
    baseLocations: [0, 0.22, 0.5, 0.78, 1],
    meshA: {
      colors: ['rgba(92, 225, 230, 0.19)', 'rgba(34, 211, 238, 0.06)', 'transparent'],
      start: { x: 0.05, y: 0.02 },
      end: { x: 0.8, y: 0.6 },
    },
    meshB: {
      colors: ['transparent', 'rgba(56, 189, 248, 0.08)', 'rgba(3, 5, 10, 0.55)'],
      start: { x: 0.2, y: 0.3 },
      end: { x: 1, y: 1 },
    },
    spotlight: { color: '#5CE1E6', opacity: 0.36 },
    auroras: [
      { color: '#38BDF8', opacity: 0.16, size: 320, top: -50, right: -120, blur: 88 },
      { color: '#2DD4BF', opacity: 0.18, size: 440, bottom: -230, left: -80, blur: 105 },
    ],
    vignette: ['transparent', 'rgba(2, 3, 6, 0.52)', 'rgba(1, 1, 3, 0.97)'],
    shimmer: 'rgba(125, 211, 252, 0.06)',
    sheen: 'rgba(186, 240, 245, 0.05)',
    starColor: '#CFF7FA',
  },
  evening: {
    base: ['#030407', '#05060D', '#070911', '#06070C', '#030405'],
    baseLocations: [0, 0.24, 0.52, 0.78, 1],
    meshA: {
      colors: ['rgba(92, 225, 230, 0.2)', 'rgba(45, 212, 191, 0.07)', 'transparent'],
      start: { x: 0.05, y: 0 },
      end: { x: 0.9, y: 0.55 },
    },
    meshB: {
      colors: ['transparent', 'rgba(124, 58, 237, 0.07)', 'rgba(2, 3, 8, 0.6)'],
      start: { x: 0.15, y: 0.25 },
      end: { x: 0.95, y: 1 },
    },
    spotlight: { color: '#5CE1E6', opacity: 0.4 },
    auroras: [
      { color: '#A78BFA', opacity: 0.13, size: 300, top: -50, right: -110, blur: 88 },
      { color: '#2DD4BF', opacity: 0.2, size: 460, bottom: -230, left: -85, blur: 108 },
    ],
    vignette: ['transparent', 'rgba(2, 2, 6, 0.55)', 'rgba(1, 1, 3, 0.97)'],
    shimmer: 'rgba(92, 225, 230, 0.07)',
    sheen: 'rgba(196, 246, 248, 0.055)',
    starColor: '#D6EFFF',
  },
  night: {
    base: ['#020204', '#03040A', '#05060E', '#04050A', '#020203'],
    baseLocations: [0, 0.26, 0.54, 0.8, 1],
    meshA: {
      colors: ['rgba(45, 212, 191, 0.12)', 'rgba(92, 225, 230, 0.04)', 'transparent'],
      start: { x: 0.05, y: 0 },
      end: { x: 0.85, y: 0.5 },
    },
    meshB: {
      colors: ['transparent', 'rgba(79, 70, 229, 0.06)', 'rgba(1, 1, 5, 0.65)'],
      start: { x: 0.2, y: 0.3 },
      end: { x: 1, y: 1 },
    },
    spotlight: { color: '#2DD4BF', opacity: 0.3 },
    auroras: [
      { color: '#4F46E5', opacity: 0.11, size: 300, top: -45, right: -100, blur: 85 },
      { color: '#2DD4BF', opacity: 0.15, size: 400, bottom: -200, left: -75, blur: 100 },
    ],
    vignette: ['transparent', 'rgba(1, 1, 4, 0.6)', 'rgba(0, 0, 2, 0.98)'],
    shimmer: 'rgba(165, 180, 252, 0.045)',
    sheen: 'rgba(180, 200, 255, 0.04)',
    starColor: '#C7D2FE',
  },
}

const DRIFT_MS = 15000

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
              ...(Platform.OS === 'web' ? ({ filter: `blur(${spec.blur ?? 70}px)` } as any) : {}),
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
          style={[StyleSheet.absoluteFill, { borderRadius: spec.size / 2, overflow: 'hidden' }]}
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

/** Large, slow-breathing glow that anchors the eye behind the hero card. */
function HeroSpotlight({
  color,
  opacity,
  reduceMotion,
}: {
  color: string
  opacity: number
  reduceMotion: boolean
}) {
  const breath = useSharedValue(0)

  useEffect(() => {
    if (reduceMotion) {
      breath.value = 0.5
      return
    }
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 5200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps -- breath is a stable shared value
  }, [reduceMotion])

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity * (0.72 + breath.value * 0.28),
    transform: [{ scale: 0.94 + breath.value * 0.08 }],
  }))

  const size = 460

  if (Platform.OS === 'web') {
    return (
      <Animated.View style={[styles.spotlightWrap, { width: size, height: size }, animStyle]}>
        <View
          style={[
            styles.spotlightCore,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ...({ filter: 'blur(110px)' } as any),
            },
          ]}
        />
      </Animated.View>
    )
  }

  return (
    <Animated.View style={[styles.spotlightWrap, { width: size, height: size }, animStyle]}>
      {[1, 0.7, 0.44].map((mult, i) => (
        <View
          key={i}
          style={[
            styles.spotlightCore,
            {
              width: size * mult,
              height: size * mult,
              borderRadius: (size * mult) / 2,
              backgroundColor: color,
              opacity: 0.4 / (i + 1),
              alignSelf: 'center',
              marginTop: (size * (1 - mult)) / 2,
            },
          ]}
        />
      ))}
    </Animated.View>
  )
}

type StarSpec = { xPct: number; yPct: number; size: number; delayMs: number; durationMs: number }

/** Deterministic, evenly-scattered dust field — not random, so it never jitters between renders. */
const STAR_FIELD: StarSpec[] = Array.from({ length: 20 }, (_, i) => {
  const seed = i * 137.51
  const xPct = ((Math.sin(seed) + 1) / 2) * 92 + 4
  const yPct = ((Math.cos(seed * 1.7) + 1) / 2) * 62 + 4
  const size = 1.4 + ((i * 7) % 5) * 0.35
  const delayMs = (i * 480) % 3600
  const durationMs = 2800 + ((i * 311) % 2600)
  return { xPct, yPct, size, delayMs, durationMs }
})

function Star({
  spec,
  color,
  reduceMotion,
}: {
  spec: StarSpec
  color: string
  reduceMotion: boolean
}) {
  const twinkle = useSharedValue(0)

  useEffect(() => {
    if (reduceMotion) {
      twinkle.value = 0.5
      return
    }
    twinkle.value = withDelay(
      spec.delayMs,
      withRepeat(
        withSequence(
          withTiming(1, { duration: spec.durationMs, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.15, { duration: spec.durationMs, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps -- twinkle is a stable shared value
  }, [reduceMotion])

  const animStyle = useAnimatedStyle(() => ({
    opacity: 0.1 + twinkle.value * 0.55,
  }))

  return (
    <Animated.View
      style={[
        styles.star,
        {
          left: `${spec.xPct}%`,
          top: `${spec.yPct}%`,
          width: spec.size,
          height: spec.size,
          borderRadius: spec.size / 2,
          backgroundColor: color,
        },
        animStyle,
      ]}
    />
  )
}

function StarField({ color, reduceMotion }: { color: string; reduceMotion: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {STAR_FIELD.map((spec, i) => (
        <Star key={i} spec={spec} color={color} reduceMotion={reduceMotion} />
      ))}
    </View>
  )
}

export function HomeEveningBackdrop({ phase = 'evening' }: Props): React.ReactElement {
  const theme = PHASE_THEMES[phase]
  const [reduceMotion, setReduceMotion] = useState(false)

  const drifts: DriftValues[] = [
    { x: useSharedValue(0), y: useSharedValue(0), scale: useSharedValue(1) },
    { x: useSharedValue(0), y: useSharedValue(0), scale: useSharedValue(1) },
  ]

  const sheenDrift = useSharedValue(0)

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
    if (reduceMotion) return
    drifts.forEach((d, i) => {
      const dur = DRIFT_MS + i * 2400
      const xAmp = 14 + i * 8
      const yAmp = 18 + i * 10
      d.x.value = withRepeat(
        withSequence(
          withTiming(xAmp, { duration: dur, easing: Easing.inOut(Easing.sin) }),
          withTiming(-xAmp * 0.7, { duration: dur * 1.05, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: dur * 0.95, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
      d.y.value = withRepeat(
        withSequence(
          withTiming(-yAmp, { duration: dur * 1.08, easing: Easing.inOut(Easing.sin) }),
          withTiming(yAmp * 0.6, { duration: dur, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: dur * 0.92, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
      d.scale.value = 1
    })
    sheenDrift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 9000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps -- drift refs are stable shared values
  }, [reduceMotion, phase])

  const sheenStyle = useAnimatedStyle(() => ({
    opacity: 0.5 + sheenDrift.value * 0.5,
    transform: [{ translateY: -30 + sheenDrift.value * 24 }, { rotate: '-14deg' }],
  }))

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Layer 1 — deep base mesh, near-black foundation */}
      <LinearGradient
        colors={theme.base}
        locations={theme.baseLocations}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 2 — diagonal colour mesh A / B */}
      <LinearGradient
        colors={theme.meshA.colors}
        start={theme.meshA.start}
        end={theme.meshA.end}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={theme.meshB.colors}
        start={theme.meshB.start}
        end={theme.meshB.end}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 3 — focal spotlight behind the hero, breathing slowly */}
      <HeroSpotlight
        color={theme.spotlight.color}
        opacity={theme.spotlight.opacity}
        reduceMotion={reduceMotion}
      />

      {/* Layer 4 — secondary drifting glows */}
      {theme.auroras.map((spec, i) => (
        <AuroraBlob
          key={`${phase}-aurora-${i}`}
          spec={spec}
          drift={drifts[i] ?? drifts[0]}
          reduceMotion={reduceMotion}
        />
      ))}

      {/* Layer 5 — drifting stardust, the premium micro-detail */}
      <StarField color={theme.starColor} reduceMotion={reduceMotion} />

      {/* Layer 6 — top light leak */}
      <LinearGradient
        colors={[theme.shimmer, 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.35 }}
        style={styles.topShimmer}
      />

      {/* Layer 7 — diagonal glass sheen, the signature "polished" touch */}
      <Animated.View style={[styles.sheenWrap, sheenStyle]} pointerEvents="none">
        <LinearGradient
          colors={['transparent', theme.sheen, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Layer 8 — cinematic edge vignette for depth */}
      <LinearGradient
        colors={theme.vignette}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Layer 9 — subtle film grain (CSS noise on web) */}
      {Platform.OS === 'web' ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            {
              opacity: 0.045,
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
              backgroundRepeat: 'repeat',
              backgroundSize: '128px 128px',
            } as any,
          ]}
        />
      ) : null}

      {/* Layer 10 — soft bottom ink pool for tab bar depth */}
      <LinearGradient
        colors={['transparent', 'rgba(0, 0, 0, 0.6)']}
        locations={[0.32, 1]}
        style={styles.bottomInk}
      />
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
  spotlightWrap: {
    position: 'absolute',
    top: -160,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -230,
    overflow: 'hidden',
  },
  spotlightCore: {
    position: 'absolute',
  },
  star: {
    position: 'absolute',
  },
  topShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '38%',
  },
  sheenWrap: {
    position: 'absolute',
    top: 0,
    left: -60,
    right: -60,
    height: 260,
  },
  bottomInk: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '40%',
  },
})
