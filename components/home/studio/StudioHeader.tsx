import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { PraaniWordmark } from '../../../components/brand/PraaniWordmark'
import type { DayPhase } from '../../../utils/homeTheme'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
  compact?: boolean
}

function titleCaseName(raw: string): string {
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

const SUBTITLE_MAP: Record<DayPhase, string> = {
  morning: 'Start your day with intention.',
  afternoon: 'A mindful pause to reset your day.',
  evening: 'Wind down from your day.',
  night: 'Let go and prepare for restful sleep.',
}

export function StudioHeader({
  dayPhase,
  displayName,
  compact = false,
}: Props): React.ReactElement {
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = titleCaseName(displayName?.trim() || 'there')
  const subtitle = `${SUBTITLE_MAP[dayPhase]}`
  const brandSize = compact ? 28 : 36

  return (
    <View style={styles.wrap}>
      <View style={styles.brandRow}>
        <PraaniWordmark fontSize={brandSize} />
      </View>
      <Text style={[styles.greetingLine, styles.greetingLineBelowBrand]}>
        <Text style={[styles.greeting, !compact && styles.greetingRegular]}>{greeting}, </Text>
        <Text style={[styles.greetingName, !compact && styles.greetingRegular]}>{name}</Text>
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 6,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  greetingLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  greetingLineBelowBrand: {
    marginTop: 10,
  },
  greeting: {
    fontFamily: DisplayFonts.bold,
    fontSize: 30,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  greetingName: {
    fontFamily: DisplayFonts.bold,
    fontSize: 30,
    color: '#2E5E4E',
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  greetingRegular: {
    fontSize: 32,
    lineHeight: 38,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    color: 'rgba(107, 125, 117, 0.7)',
    lineHeight: 20,
  },
})
