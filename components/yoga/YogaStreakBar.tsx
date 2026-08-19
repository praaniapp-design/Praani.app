import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  streak: number
  totalMinutes: number
  doneToday: boolean
}

export const YogaStreakBar: React.FC<Props> = ({ streak, totalMinutes, doneToday }) => (
  <View style={[styles.bar, YogaTheme.shadows.card]}>
    <View style={styles.stat}>
      <View style={styles.statRow}>
        <Icon
          name="flame"
          size={18}
          color={streak > 0 ? HomeStudioTheme.leaf : HomeStudioTheme.textMuted}
        />
        <Text style={[styles.num, streak > 0 && styles.numStreak]}>{streak}</Text>
      </View>
      <Text style={styles.label}>day streak</Text>
    </View>
    <View style={styles.divider} />
    <View style={styles.stat}>
      <View style={styles.statRow}>
        <Icon name="time-outline" size={18} color={HomeStudioTheme.textMuted} />
        <Text style={styles.num}>{totalMinutes}</Text>
      </View>
      <Text style={styles.label}>minutes</Text>
    </View>
    <View style={styles.divider} />
    <View style={styles.stat}>
      <View style={styles.statRow}>
        {doneToday ? (
          <Icon name="checkmark-circle" size={20} color={HomeStudioTheme.leaf} />
        ) : (
          <Icon name="ellipse-outline" size={20} color={HomeStudioTheme.textMuted} />
        )}
        <Text style={[styles.num, doneToday && styles.numDone]}>{doneToday ? 'Done' : '—'}</Text>
      </View>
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
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: YogaTheme.cardBackground,
    borderRadius: YogaTheme.radius.lg,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  stat: { flex: 1, alignItems: 'center' },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  num: {
    fontFamily: NumericFonts.bold,
    fontSize: 20,
    color: YogaTheme.textPrimary,
  },
  numStreak: { color: HomeStudioTheme.leaf },
  numDone: { color: HomeStudioTheme.leaf, fontSize: 14, fontFamily: HomeFonts.bold },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: YogaTheme.borderLight,
  },
})
