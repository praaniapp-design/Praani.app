/**
 * QuickStartRow — "I have N minutes" three-pill shortcut.
 * Shown in Momentum stage and above (not for Foundation newcomers).
 *
 * 2 min → Box breathing session (always free-tier)
 * 5 min → BreathingScreen hub
 * 10 min → DailyResetPicker (existing screen)
 */
import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { HomeFonts } from '../../../constants/HomeTypography'
import type { MainStackParamList } from '../../../types'

type NavigateFn = <T extends keyof MainStackParamList>(
  name: T,
  params?: MainStackParamList[T]
) => void

type Props = {
  navigateMain: NavigateFn
  compact?: boolean
}

type TimePill = {
  label: string
  sublabel: string
  onTap: (nav: NavigateFn) => void
}

const TIME_PILLS: TimePill[] = [
  {
    label: '2 min',
    sublabel: 'Breathe',
    onTap: (nav) =>
      nav('BreathingSession', {
        techniqueId: 'box',
        durationSec: 120,
      } as MainStackParamList['BreathingSession']),
  },
  {
    label: '5 min',
    sublabel: 'Reset',
    onTap: (nav) => nav('BreathingScreen'),
  },
  {
    label: '10 min',
    sublabel: 'Flow',
    onTap: (nav) => nav('DailyResetPicker'),
  },
]

export function QuickStartRow({ navigateMain, compact = false }: Props): React.ReactElement {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <Text style={styles.label}>I have…</Text>
      <View style={styles.row}>
        {TIME_PILLS.map((pill) => (
          <Pressable
            key={pill.label}
            style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
            onPress={() => pill.onTap(navigateMain)}
            accessibilityRole="button"
            accessibilityLabel={`Quick start ${pill.label} ${pill.sublabel}`}
          >
            <Text style={styles.pillTime}>{pill.label}</Text>
            <Text style={styles.pillSub}>{pill.sublabel}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  wrapCompact: {
    marginBottom: 6,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  pill: {
    flex: 1,
    backgroundColor: HomeStudioTheme.cream,
    borderRadius: PraaniTheme.radius.pill,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    paddingVertical: 12,
    alignItems: 'center',
    ...PraaniTheme.shadowCard,
  },
  pillPressed: {
    opacity: 0.75,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  pillTime: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HomeStudioTheme.ink,
    lineHeight: 20,
  },
  pillSub: {
    fontFamily: HomeFonts.regular,
    fontSize: 11,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 15,
  },
})
