import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { DailyCheckin } from '../../redux/moodSlice'
import type { QuickFeeling } from '../../utils/homePrescription'
import { Icon } from '../ui/Icon'

type Props = {
  todayCheckin: DailyCheckin | undefined
  onPickFeeling: (feeling: QuickFeeling) => void
  onOpenCheckIn: () => void
}

type FeelingConfig = {
  id: QuickFeeling
  label: string
  hint: string
  accent: string
}

const FEELINGS: FeelingConfig[] = [
  { id: 'wired', label: 'Wired', hint: 'Tense', accent: '#F87171' },
  { id: 'flat', label: 'Flat', hint: 'Drained', accent: '#A78BFA' },
  { id: 'ok', label: 'Steady', hint: 'Balanced', accent: '#34D399' },
]

export function HomeCoachStrip({
  todayCheckin,
  onPickFeeling,
  onOpenCheckIn,
}: Props): React.ReactElement {
  const pick = (id: QuickFeeling) => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync()
    onPickFeeling(id)
  }

  if (todayCheckin) {
    return (
      <TouchableOpacity
        style={styles.tunedRow}
        onPress={onOpenCheckIn}
        activeOpacity={0.7}
        accessibilityRole="button"
      >
        <Icon name="checkmark-circle" size={14} color="#34D399" />
        <Text style={styles.tunedText}>
          Tuned to your check-in
          {todayCheckin.stress != null ? ` · stress ${todayCheckin.stress}/10` : ''}
        </Text>
        <Text style={styles.tunedChange}>Update</Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.root}>
      <Text style={styles.question}>How are you right now?</Text>
      <View style={styles.row}>
        {FEELINGS.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[
              styles.chip,
              { borderColor: `${f.accent}38`, backgroundColor: `${f.accent}0D` },
            ]}
            onPress={() => pick(f.id)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`${f.label} — ${f.hint}`}
          >
            <View style={[styles.dot, { backgroundColor: f.accent }]} />
            <Text style={[styles.chipLabel, { color: f.accent }]}>{f.label}</Text>
            <Text style={styles.chipHint}>{f.hint}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    marginTop: 20,
  },
  question: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(180,182,200,0.70)',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  chipLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    letterSpacing: 0.1,
  },
  chipHint: {
    fontFamily: HomeFonts.regular,
    fontSize: 10,
    color: 'rgba(160,162,180,0.65)',
  },
  tunedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 16,
  },
  tunedText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#A1A1B5',
  },
  tunedChange: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.leaf,
  },
})
