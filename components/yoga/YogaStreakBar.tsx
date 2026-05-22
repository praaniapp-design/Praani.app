import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  streak: number
  totalMinutes: number
  doneToday: boolean
}

export const YogaStreakBar: React.FC<Props> = ({ streak, totalMinutes, doneToday }) => (
  <View style={styles.bar}>
    <View style={styles.stat}>
      <Text style={styles.num}>{streak}</Text>
      <Text style={styles.label}>day streak</Text>
    </View>
    <View style={styles.divider} />
    <View style={styles.stat}>
      <Text style={styles.num}>{totalMinutes}</Text>
      <Text style={styles.label}>minutes</Text>
    </View>
    <View style={styles.divider} />
    <View style={[styles.stat, styles.todayStat]}>
      <Text style={[styles.num, doneToday && styles.numDone]}>{doneToday ? '✓' : '—'}</Text>
      <Text style={styles.label}>today</Text>
    </View>
  </View>
)

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.lg,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  stat: { flex: 1, alignItems: 'center' },
  todayStat: {},
  num: {
    fontSize: 20,
    fontWeight: '700',
    color: YogaTheme.text,
    marginBottom: 2,
  },
  numDone: { color: YogaTheme.accent },
  label: {
    fontSize: 11,
    color: YogaTheme.textMuted,
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: YogaTheme.borderLight,
  },
})
