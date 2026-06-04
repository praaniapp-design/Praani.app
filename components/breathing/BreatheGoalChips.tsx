import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { BreatheGoalChip } from '../../data/breathingTechniques'

type Props = {
  chips: BreatheGoalChip[]
  selectedId: string
  onSelect: (id: string) => void
}

export const BreatheGoalChips: React.FC<Props> = ({ chips, selectedId, onSelect }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.scroll}
  >
    {chips.map((chip) => {
      const selected = chip.id === selectedId
      return (
        <TouchableOpacity
          key={chip.id}
          style={[styles.chip, selected && styles.chipSelected]}
          onPress={() => onSelect(chip.id)}
          activeOpacity={0.8}
        >
          <Text style={[styles.label, selected && styles.labelSelected]}>{chip.label}</Text>
        </TouchableOpacity>
      )
    })}
  </ScrollView>
)

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: AppTheme.breatheHub.surface,
    borderWidth: 1,
    borderColor: AppTheme.breatheHub.borderLight,
  },
  chipSelected: {
    backgroundColor: AppTheme.breatheHub.accent,
    borderColor: AppTheme.breatheHub.accent,
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.breatheHub.textSecondary,
  },
  labelSelected: {
    color: AppTheme.dark.background,
  },
})
