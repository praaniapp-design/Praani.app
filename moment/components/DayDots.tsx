import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Palette } from '../theme/tokens'
import { useReducedMotion } from '../hooks/useReducedMotion'

type Props = {
  nowIndex: number
  done: number[]
  palette: Palette
  popIndex?: number | null
}

function Dot({
  done,
  now,
  pop,
  palette,
  reduced,
}: {
  done: boolean
  now: boolean
  pop: boolean
  palette: Palette
  reduced: boolean
}) {
  const scale = useRef(new Animated.Value(1)).current
  useEffect(() => {
    if (!pop || reduced) return
    scale.setValue(0.4)
    Animated.timing(scale, {
      toValue: 1.6,
      duration: 1400,
      useNativeDriver: true,
    }).start()
  }, [pop, reduced, scale])

  return (
    <View style={styles.slot}>
      <View
        style={[
          styles.dot,
          done && {
            backgroundColor: palette.c3,
            shadowColor: palette.glow,
            shadowOpacity: 1,
            shadowRadius: 6,
          },
          now &&
            !done && {
              backgroundColor: 'transparent',
              borderWidth: 1.2,
              borderColor: palette.muted,
            },
          !done && !now && { backgroundColor: palette.line },
        ]}
      />
      {pop && !reduced ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pop,
            {
              borderColor: palette.c3,
              transform: [{ scale }],
              opacity: scale.interpolate({
                inputRange: [0.4, 1.6],
                outputRange: [1, 0],
              }),
            },
          ]}
        />
      ) : null}
    </View>
  )
}

export function DayDots({ nowIndex, done, palette, popIndex }: Props) {
  const reduced = useReducedMotion()
  return (
    <View style={styles.row} accessibilityRole="image" accessibilityLabel="Today's moments">
      {[0, 1, 2, 3].map((i) => (
        <Dot
          key={i}
          done={done.includes(i)}
          now={i === nowIndex}
          pop={popIndex === i}
          palette={palette}
          reduced={reduced}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 11,
    height: 16,
    alignItems: 'center',
  },
  slot: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pop: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
})
