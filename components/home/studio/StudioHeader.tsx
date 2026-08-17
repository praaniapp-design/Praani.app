import React from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../../../constants/AppConfig'
import { DisplayFonts, HomeFonts, NumericFonts } from '../../../constants/HomeTypography'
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
          <PraaniWordmark serif />
        </View>
        {currentStreak >= 1 ? (
          <View style={styles.streak}>
            <Icon name="flame" size={13} color={HomeStudioTheme.leaf} />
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
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: HomeStudioTheme.cream,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  greetingName: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: HomeStudioTheme.leaf,
    letterSpacing: -0.5,
    lineHeight: 34,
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
    backgroundColor: 'rgba(30, 107, 87, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.28)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: HomeStudioTheme.pillRadius,
  },
  streakText: {
    fontFamily: NumericFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
  },
})
