import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native'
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(21, 34, 56, 0.1)',
  },
  chipSelected: {
    backgroundColor: '#5B4FCF',
    borderColor: '#5B4FCF',
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#5C6B7E',
  },
  labelSelected: {
    color: '#FFFFFF',
  },
})
