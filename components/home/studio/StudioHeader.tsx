import React from 'react'
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { PraaniWordmark } from '../../../components/brand/PraaniWordmark'
import { HomeStreakArc } from '../HomeStreakArc'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../../constants/HomeTypography'
import type { DayPhase } from '../../../utils/homeTheme'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
  completedSessions: { completedAt: string }[]
  daysThisWeek: number
  compact?: boolean
  /** Time-aware line under the greeting (replaces the generic promise). */
  line?: string
  /** Non-members: small "Free earbuds" badge → membership. */
  onBuds?: () => void
}

function titleCaseName(raw: string): string {
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

/**
 * Home top chrome — flat mobile app bar, not a website masthead card.
 * Brand left, streak + week arc right, greeting below.
 */
export function StudioHeader({
  dayPhase,
  displayName,
  currentStreak,
  completedSessions,
  daysThisWeek,
  compact = false,
  line,
  onBuds,
}: Props): React.ReactElement {
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const trimmed = displayName?.trim()
  const name = trimmed ? titleCaseName(trimmed) : null
  const brandSize = compact ? 32 : 38
  const { width } = useWindowDimensions()
  const showStreak = currentStreak > 0 && !(onBuds && width < 400)

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]} accessibilityRole="header">
      <View style={styles.topRow}>
        <PraaniWordmark
          fontSize={brandSize}
          color={HomeStudioTheme.ink}
          style={styles.brand}
          showTagline={!onBuds}
        />

        <View style={styles.rightCluster}>
          {onBuds ? (
            <Pressable
              onPress={onBuds}
              accessibilityRole="button"
              accessibilityLabel="Free Praani earbuds with corporate membership"
              style={styles.buds}
              testID="home-buds-badge"
            >
              <View style={styles.budsDot} />
              <Text style={styles.budsT}>Free earbuds</Text>
            </Pressable>
          ) : null}
          {!onBuds && (completedSessions.length > 0 || currentStreak > 0) ? (
            <HomeStreakArc completedSessions={completedSessions} currentStreak={currentStreak} />
          ) : null}
          {showStreak ? (
            <View
              style={styles.streak}
              accessibilityLabel={`${currentStreak} day streak, ${daysThisWeek} of 7 days this week`}
              accessibilityRole="text"
            >
              <Icon name="flame" size={14} color={HomeStudioTheme.forest} />
              <Text style={styles.streakNum}>{currentStreak}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <Text style={[styles.greeting, compact && styles.greetingCompact]} numberOfLines={1}>
        {greeting}
        {name ? (
          <Text style={styles.greetingName}>
            {', '}
            {name}
          </Text>
        ) : null}
      </Text>
      <Text
        style={[styles.promise, compact && styles.promiseCompact]}
        accessibilityRole="text"
        accessibilityLabel={line ?? HomeStudioTheme.copy.appPromise}
      >
        {line ?? HomeStudioTheme.copy.appPromise}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 18,
    paddingHorizontal: 4,
  },
  wrapCompact: {
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: {
    flexShrink: 1,
    flexGrow: 1,
    minWidth: 0,
    marginRight: 8,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buds: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    minHeight: 30,
    borderRadius: 999,
    backgroundColor: 'rgba(176,138,90,.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(176,138,90,.45)',
  },
  budsDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#B08A5A' },
  budsT: { color: '#7A6448', fontFamily: HomeFonts.medium, fontSize: 12 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  streakNum: {
    fontFamily: NumericFonts.bold,
    fontSize: 13,
    color: HomeStudioTheme.forest,
    letterSpacing: -0.2,
  },
  greeting: {
    marginTop: 10,
    fontFamily: HomeFonts.medium,
    fontSize: 17,
    lineHeight: 22,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: -0.2,
  },
  greetingCompact: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 20,
  },
  greetingName: {
    fontFamily: DisplayFonts.semiBold,
    color: HomeStudioTheme.ink,
  },
  promise: {
    marginTop: 4,
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    lineHeight: 18,
    color: HomeStudioTheme.forest,
    letterSpacing: -0.15,
  },
  promiseCompact: {
    fontSize: 13,
    lineHeight: 17,
  },
})
