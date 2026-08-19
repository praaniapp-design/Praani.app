import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'

export const WALK_DURATION_OPTIONS_MIN = [5, 10, 15, 20, 30] as const

type Props = {
  valueMin: number
  onChange: (min: number) => void
  /** Recommended target — shows a subtle “goal” hint when not selected. */
  recommendedMin?: number
  disabled?: boolean
}

export function WalkDurationPicker({
  valueMin,
  onChange,
  recommendedMin,
  disabled = false,
}: Props): React.ReactElement {
  return (
    <View style={styles.row}>
      {WALK_DURATION_OPTIONS_MIN.map((min) => {
        const selected = valueMin === min
        const isRecommended = recommendedMin != null && min === recommendedMin
        return (
          <TouchableOpacity
            key={min}
            disabled={disabled}
            onPress={() => onChange(min)}
            style={[styles.chip, selected && styles.chipSelected, disabled && styles.chipDisabled]}
            accessibilityLabel={`${min} minute walk`}
            accessibilityState={{ selected }}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{min} min</Text>
            {isRecommended && !selected ? <Text style={styles.hint}>goal</Text> : null}
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minWidth: 58,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    backgroundColor: PraaniTheme.card,
    borderColor: PraaniTheme.border,
  },
  chipSelected: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderColor: HomeStudioTheme.accent,
  },
  chipDisabled: { opacity: 0.45 },
  chipText: {
    fontFamily: NumericFonts.bold,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  chipTextSelected: {
    color: PraaniTheme.primary,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 9,
    color: PraaniTheme.muted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
})
