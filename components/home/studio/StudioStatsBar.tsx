import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeFonts, NumericFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  minutesToday: number
  currentStreak: number
  daysThisWeek: number
  onPressStreak?: () => void
  compact?: boolean
}

/**
 * Inline today stats — soft Moment whisper, Inter numerals (logic unchanged).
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
    <View
      style={[styles.wrap, compact && styles.wrapCompact]}
      accessibilityRole="summary"
      accessibilityLabel={`${minutesToday} minutes today, ${currentStreak} day streak, ${daysThisWeek} of 7 practice days`}
    >
      <View style={styles.inner}>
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
            <Icon name="flame" size={14} color={HomeStudioTheme.forest} />
          </View>
          <Text style={styles.label}>streak</Text>
        </Pressable>

        <View style={styles.divider} />

        <View style={styles.cell}>
          <Text style={styles.value}>
            {daysThisWeek}
            <Text style={styles.valueMuted}>/7</Text>
          </Text>
          <Text style={styles.label}>days</Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 18,
    marginBottom: 2,
  },
  wrapCompact: {
    marginTop: 12,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
    backgroundColor: 'rgba(255,255,255,0.42)',
    ...Platform.select({
      web: { boxShadow: '0 0 0 1px rgba(26,43,37,0.04), 0 14px 32px -26px rgba(26,43,37,0.28)' },
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
      },
      android: { elevation: 1 },
      default: {},
    }),
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  pressed: {
    opacity: Platform.OS === 'web' ? 0.88 : 0.75,
  },
  streakValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  value: {
    fontFamily: NumericFonts.semiBold,
    fontSize: 20,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.3,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  valueMuted: {
    fontFamily: NumericFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textMuted,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 10.5,
    color: HomeStudioTheme.textMuted,
    letterSpacing: 0.2,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 26,
    backgroundColor: PraaniTheme.line,
  },
})
