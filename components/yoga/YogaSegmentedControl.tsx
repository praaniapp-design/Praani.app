import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'

export type SegmentOption = { id: string; label: string }

type Props = {
  options: SegmentOption[]
  selectedId: string
  onSelect: (id: string) => void
}

export const YogaSegmentedControl: React.FC<Props> = ({ options, selectedId, onSelect }) => (
  <View style={styles.wrap}>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {options.map((opt) => {
        const active = opt.id === selectedId
        return (
          <TouchableOpacity
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            style={[styles.pill, active && styles.pillActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            aria-pressed={active}
          >
            <Text style={[styles.pillText, active && styles.pillTextActive]}>{opt.label}</Text>
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    minHeight: 48,
    marginBottom: 16,
  },
  row: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    marginRight: 8,
  },
  pillActive: {
    backgroundColor: YogaTheme.accentLight,
    borderColor: YogaTheme.accent,
  },
  pillText: { fontSize: 14, fontWeight: '600', color: YogaTheme.textSecondary },
  pillTextActive: { color: YogaTheme.accent },
})
