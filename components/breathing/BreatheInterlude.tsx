import React, { useEffect, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, Text } from 'react-native'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'

type Props = {
  onComplete: () => void
  /** Override the backdrop (yoga sessions pass their own). */
  backgroundColor?: string
  /** Optional line under the countdown, e.g. the opening pose. */
  sub?: string
}

const INITIAL_DELAY_MS = 600
const STEP_MS = 1000
const FADE_MS = 400

export const BreatheInterlude: React.FC<Props> = ({ onComplete, backgroundColor, sub }) => {
  const [step, setStep] = useState(3)
  const containerOpacity = useRef(new Animated.Value(1)).current
  const textOpacity = useRef(new Animated.Value(0)).current
  const textTranslateY = useRef(new Animated.Value(12)).current
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true

    const fadeInText = () =>
      new Promise<void>((resolve) => {
        Animated.parallel([
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: FADE_MS,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(textTranslateY, {
            toValue: 0,
            duration: FADE_MS,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start(() => resolve())
      })

    const fadeOutAll = () =>
      new Promise<void>((resolve) => {
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: FADE_MS,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }).start(() => resolve())
      })

    const run = async () => {
      await new Promise((r) => setTimeout(r, INITIAL_DELAY_MS))
      if (!mountedRef.current) {
        return
      }
      await fadeInText()

      for (const n of [3, 2, 1] as const) {
        if (!mountedRef.current) {
          return
        }
        setStep(n)
        await new Promise((r) => setTimeout(r, STEP_MS))
      }

      if (!mountedRef.current) {
        return
      }
      await fadeOutAll()
      if (mountedRef.current) {
        onComplete()
      }
    }

    void run()

    return () => {
      mountedRef.current = false
      containerOpacity.stopAnimation()
      textOpacity.stopAnimation()
      textTranslateY.stopAnimation()
    }
  }, [containerOpacity, textOpacity, textTranslateY, onComplete])

  return (
    <Animated.View
      style={[
        styles.overlay,
        backgroundColor ? { backgroundColor } : null,
        { opacity: containerOpacity },
      ]}
    >
      <Animated.View
        style={{
          opacity: textOpacity,
          transform: [{ translateY: textTranslateY }],
          alignItems: 'center',
        }}
      >
        <Text style={styles.relax}>Relax</Text>
        <Text style={styles.countdown}>{step}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BreatheSessionTheme.bg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  relax: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: BreatheSessionTheme.textMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  countdown: {
    fontFamily: NumericFonts.extraBold,
    fontSize: 72,
    color: BreatheSessionTheme.text,
    letterSpacing: -2,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheSessionTheme.textMuted,
    marginTop: 14,
  },
})
