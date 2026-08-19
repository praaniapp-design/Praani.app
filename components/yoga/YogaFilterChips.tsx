import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import YogaTheme from '../../constants/YogaTheme'

type Chip = { id: string; label: string }

type Props = {
  chips: Chip[]
  selectedId: string
  onSelect: (id: string) => void
}

export const YogaFilterChips: React.FC<Props> = ({ chips, selectedId, onSelect }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
    {chips.map((chip) => {
      const active = chip.id === selectedId
      return (
        <TouchableOpacity
          key={chip.id}
          style={[styles.chip, active && styles.chipActive]}
          onPress={() => onSelect(chip.id)}
          activeOpacity={0.85}
        >
          <Text style={[styles.label, active && styles.labelActive]}>{chip.label}</Text>
        </TouchableOpacity>
      )
    })}
  </ScrollView>
)

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: YogaTheme.spacing.lg,
    gap: 8,
    paddingBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  chipActive: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: YogaTheme.textSecondary,
  },
  labelActive: { color: HomeStudioTheme.ink },
})
