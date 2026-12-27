import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

export type FilterChip = { id: string; label: string }

type Props = {
  chips: FilterChip[]
  selectedId: string
  onSelect: (id: string) => void
}

export function FilterChipRail({ chips, selectedId, onSelect }: Props): React.ReactElement {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {chips.map((chip) => {
        const on = chip.id === selectedId
        return (
          <TouchableOpacity
            key={chip.id}
            onPress={() => onSelect(chip.id)}
            style={[styles.chip, on && styles.chipOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            aria-pressed={on}
          >
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{chip.label}</Text>
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
    paddingRight: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: HomeStudioTheme.cream,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
  },
  chipOn: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
  },
  chipTextOn: {
    color: '#FFFFFF',
  },
})
