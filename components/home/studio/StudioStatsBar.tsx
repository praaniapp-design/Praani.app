import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  minutesToday: number
  currentStreak: number
  daysThisWeek: number
  onPressStreak?: () => void
  compact?: boolean
}

/**
 * Inline today stats — no card, no ring. Display-scale numbers above muted labels.
 */
export function StudioStatsBar({
  minutesToday,
  currentStreak,
  daysThisWeek,
  onPressStreak,
  compact = false,
}: Props): React.ReactElement | null {
  if (minutesToday === 0 && currentStreak === 0 && daysThisWeek === 0) {
    return null
  }
  return (
    <>
    <View
      style={[styles.wrap, compact && styles.wrapCompact]}
      accessibilityRole="summary"
      accessibilityLabel={
        daysThisWeek > 0
          ? `I used this this week. ${minutesToday} minutes today, ${currentStreak} day streak, ${daysThisWeek} of 7 days`
          : `${minutesToday} minutes today, ${currentStreak} day streak, ${daysThisWeek} of 7 practice days`
      }
    >
      <View style={styles.cell}>
        <Text style={styles.value}>{minutesToday}</Text>
        <Text style={styles.label}>min today</Text>
      </View>

      <View style={styles.divider} />

      <Pressable
        style={({ pressed }) => [styles.cell, pressed && onPressStreak && styles.pressed]}
        onPress={onPressStreak}
        disabled={!onPressStreak}
        accessibilityRole={onPressStreak ? 'button' : 'text'}
        accessibilityLabel={`${currentStreak} day streak`}
      >
        <View style={styles.streakValueRow}>
          <Text style={styles.value}>{currentStreak}</Text>
          <Icon name="flame" size={16} color={HomeStudioTheme.forest} />
        </View>
        <Text style={styles.label}>streak</Text>
      </Pressable>

      <View style={styles.divider} />

      <View style={styles.cell}>
        <Text style={styles.value}>
          {daysThisWeek}
          <Text style={styles.valueMuted}>/7</Text>
        </Text>
        <Text style={styles.label}>{daysThisWeek > 0 ? 'this week' : 'days'}</Text>
      </View>
    </View>
    {daysThisWeek > 0 ? (
      <Text style={styles.glance} accessibilityRole="text">
        I used this this week
      </Text>
    ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 20,
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  wrapCompact: {
    marginTop: 14,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  pressed: {
    opacity: Platform.OS === 'web' ? 0.85 : 0.75,
  },
  streakValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  value: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  valueMuted: {
    fontFamily: NumericFonts.medium,
    fontSize: 16,
    color: HomeStudioTheme.textMuted,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
    letterSpacing: 0.2,
  },
  glance: {
    marginTop: 2,
    marginBottom: 4,
    textAlign: 'center',
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.forest,
    letterSpacing: -0.1,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: HomeStudioTheme.glassBorder,
  },
})
