import React from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../../../constants/AppConfig'
import { HomeFonts, NumericFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import type { DayPhase } from '../../../utils/homeTheme'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'
import { formatHomeDate } from '../../../utils/homeMoodPills'
import { PraaniWordmark } from '../../brand/PraaniWordmark'
import { Icon } from '../../ui/Icon'

type Props = {
  dayPhase: DayPhase
  displayName: string | null | undefined
  currentStreak: number
}

function titleCaseName(raw: string): string {
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

export function StudioHeader({ dayPhase, displayName, currentStreak }: Props): React.ReactElement {
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = titleCaseName(displayName?.trim() || 'there')

  return (
    <View style={styles.wrap}>
      <View style={styles.brandRow}>
        <View
          style={styles.brandMark}
          accessibilityRole="header"
          accessibilityLabel={AppConfig.appName}
        >
          <Image
            source={require('../../../assets/images/icon.png')}
            style={styles.logo}
            accessibilityIgnoresInvertColors
          />
          <PraaniWordmark />
        </View>
        {currentStreak >= 1 ? (
          <View style={styles.streak}>
            <Icon name="flame-outline" size={13} color={HomeStudioTheme.cream} />
            <Text style={styles.streakText}>
              {currentStreak} day{currentStreak === 1 ? '' : 's'}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.greetingLine}>
        <Text style={styles.greeting}>{greeting}, </Text>
        <Text style={styles.greetingName}>{name}</Text>
      </Text>
      <Text style={styles.date}>{formatHomeDate()}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 11,
  },
  greetingLine: {
    marginTop: 2,
  },
  greeting: {
    fontFamily: HomeFonts.medium,
    fontSize: 17,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: -0.1,
    lineHeight: 24,
  },
  greetingName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: HomeStudioTheme.cream,
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  date: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textMuted,
    marginTop: 6,
    letterSpacing: 0.2,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: HomeStudioTheme.pillRadius,
  },
  streakText: {
    fontFamily: NumericFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.cream,
    letterSpacing: 0.2,
  },
})
