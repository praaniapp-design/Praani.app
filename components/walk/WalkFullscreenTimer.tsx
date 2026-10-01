import React, { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { formatElapsed } from '../../engine/walk/walkMetrics'

type Props = {
  elapsedMs: number
  /** Uppercase status line — same role as “Relax” on BreatheInterlude. */
  label: string
  paused?: boolean
  /** Soft goal in minutes — drives ambient ring fill only (never auto-stops). */
  targetMinutes?: number
}

const PULSE_MS = 280

/**
 * Full-screen walk timer — clear Plus Jakarta numerals; soft digit pulse only
 * (status label stays still). Ambient rings give Breathe-like stage presence.
 */
export function WalkFullscreenTimer({
  elapsedMs,
  label,
  paused,
  targetMinutes,
}: Props): React.ReactElement {
  const digitOpacity = useRef(new Animated.Value(1)).current
  const digitScale = useRef(new Animated.Value(1)).current
  const ringA = useRef(new Animated.Value(0.35)).current
  const ringB = useRef(new Animated.Value(0.2)).current
  const lastSecRef = useRef(-1)
  const ringLoopRef = useRef<Animated.CompositeAnimation | null>(null)

  const display = formatElapsed(elapsedMs)
  const sec = Math.floor(elapsedMs / 1000)
  const targetMs = targetMinutes != null && targetMinutes > 0 ? targetMinutes * 60_000 : 0
  const progress = targetMs > 0 ? Math.min(1, elapsedMs / targetMs) : 0

  useEffect(() => {
    if (paused) {
      ringLoopRef.current?.stop()
      ringLoopRef.current = null
      Animated.timing(ringA, { toValue: 0.18, duration: 280, useNativeDriver: true }).start()
      Animated.timing(ringB, { toValue: 0.1, duration: 280, useNativeDriver: true }).start()
      return
    }

    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ringA, {
            toValue: 0.55,
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(ringA, {
            toValue: 0.28,
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(ringB, {
            toValue: 0.38,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(ringB, {
            toValue: 0.16,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ])
    )
    ringLoopRef.current = loop
    loop.start()
    return () => {
      loop.stop()
      ringLoopRef.current = null
    }
  }, [paused, ringA, ringB])

  useEffect(() => {
    if (paused) {
      return
    }
    if (sec === lastSecRef.current) {
      return
    }
    lastSecRef.current = sec

    digitOpacity.setValue(0.78)
    digitScale.setValue(0.98)
    Animated.parallel([
      Animated.timing(digitOpacity, {
        toValue: 1,
        duration: PULSE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(digitScale, {
        toValue: 1,
        duration: PULSE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start()
  }, [sec, paused, digitOpacity, digitScale])

  return (
    <View style={styles.stage} pointerEvents="none">
      <Animated.View style={[styles.ring, styles.ringOuter, { opacity: ringB }]} />
      <Animated.View style={[styles.ring, styles.ringInner, { opacity: ringA }]} />
      {targetMs > 0 ? (
        <View style={[styles.ring, styles.ringProgressTrack]}>
          <View style={[styles.ringProgressFill, { opacity: 0.25 + progress * 0.55 }]} />
        </View>
      ) : null}

      <View style={styles.center}>
        <Text style={styles.label}>{label}</Text>
        <Animated.View
          style={{
            opacity: digitOpacity,
            transform: [{ scale: digitScale }],
          }}
        >
          <Text style={styles.digits} accessibilityRole="timer">
            {display}
          </Text>
        </Animated.View>
        {targetMinutes != null && targetMinutes > 0 ? (
          <Text style={styles.goalCaption}>Goal {targetMinutes} min</Text>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 168,
    zIndex: 1,
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.accentLine,
    top: '50%',
    left: '50%',
  },
  ringOuter: {
    width: 280,
    height: 280,
    marginLeft: -140,
    marginTop: -140 - 84,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  ringInner: {
    width: 200,
    height: 200,
    marginLeft: -100,
    marginTop: -100 - 84,
    borderColor: 'rgba(46, 94, 78, 0.28)',
    backgroundColor: 'rgba(46, 94, 78, 0.06)',
  },
  ringProgressTrack: {
    width: 240,
    height: 240,
    marginLeft: -120,
    marginTop: -120 - 84,
    borderColor: PraaniTheme.primaryLight,
    overflow: 'hidden',
  },
  ringProgressFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(46, 94, 78, 0.14)',
  },
  center: {
    alignItems: 'center',
    zIndex: 2,
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.ink,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    marginBottom: 10,
    textShadowColor: 'rgba(255, 251, 246, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  digits: {
    fontFamily: NumericFonts.extraBold,
    fontSize: 72,
    color: PraaniTheme.ink,
    letterSpacing: -2,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(255, 251, 246, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  goalCaption: {
    marginTop: 10,
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
    letterSpacing: 0.3,
    textShadowColor: 'rgba(255, 251, 246, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
})
