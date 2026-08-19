import React from 'react'
import { StyleSheet, View } from 'react-native'
import { HabitTheme } from '../../constants/HabitTheme'
import { habitDotWindow } from '../../engine/habitEngine'

type Props = {
  days: string[]
  /** Number of days in the window (default 28 = 4 weeks). */
  length?: number
}

export function HabitDotGrid({ days, length = 28 }: Props): React.ReactElement {
  const dots = habitDotWindow(days, length)

  return (
    <View style={styles.grid}>
      {dots.map((d, i) => {
        const isToday = i === dots.length - 1
        return (
          <View
            key={d.day}
            style={[styles.dot, d.done && styles.dotOn, isToday && !d.done && styles.dotToday]}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 14,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: HabitTheme.bgElevated,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
  },
  dotOn: {
    backgroundColor: HabitTheme.accent,
    borderColor: HabitTheme.accentGlow,
  },
  dotToday: {
    borderColor: HabitTheme.accent,
  },
})
