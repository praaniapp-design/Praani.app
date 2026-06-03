import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import AppTheme from '../../../constants/AppTheme'
import { HomeFonts } from '../../../constants/HomeTypography'

type Props = {
  progress: number
  minutesToday: number
  goalMinutes: number
}

const SIZE = 120
const STROKE = 8
const R = (SIZE - STROKE) / 2
const C = 2 * Math.PI * R

export function HomeReadinessRing({
  progress,
  minutesToday,
  goalMinutes,
}: Props): React.ReactElement {
  const offset = C * (1 - progress)

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={AppTheme.hub.border}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={AppTheme.colors.modality.breathe}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${C} ${C}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.minutes}>{minutesToday}</Text>
        <Text style={styles.goal}>of {goalMinutes} min</Text>
      </View>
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
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minutes: {
    fontFamily: HomeFonts.bold,
    fontSize: 32,
    color: AppTheme.hub.text,
    letterSpacing: -1,
  },
  goal: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.hub.textMuted,
    marginTop: -2,
  },
})
