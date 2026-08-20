import React, { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { distinctPracticeDaysInLast7 } from '../../engine/dailySessionPicker'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

type Props = {
  completedSessions: { completedAt: string }[]
  currentStreak: number
}

const SIZE = 36
const STROKE = 3
const R = (SIZE - STROKE) / 2
const C = 2 * Math.PI * R

/** Silent 7-day practice arc — no labels or badge counts. */
export function HomeStreakArc({ completedSessions, currentStreak }: Props): React.ReactElement {
  const days7 = useMemo(() => distinctPracticeDaysInLast7(completedSessions), [completedSessions])
  const progress = Math.min(1, days7 / 7)
  const dashOffset = C * (1 - progress)
  const showArc = currentStreak >= 2 || days7 >= 2

  if (!showArc) {
    return <View style={styles.placeholder} />
  }

  return (
    <View style={styles.wrap} accessibilityLabel={`${days7} of 7 practice days this week`}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={HomeStudioTheme.accentWash}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={HomeStudioTheme.leaf}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${C} ${C}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 0,
    height: SIZE,
  },
})
