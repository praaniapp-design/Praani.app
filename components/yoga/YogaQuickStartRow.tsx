import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { YogaQuickStartPreset } from '../../data/yoga-data'
import { Icon } from '../ui/Icon'

type Props = {
  presets: YogaQuickStartPreset[]
  onPressPreset: (preset: YogaQuickStartPreset) => void
}

export const YogaQuickStartRow: React.FC<Props> = ({ presets, onPressPreset }) => (
  <View style={styles.row}>
    {presets.map((preset) => (
      <TouchableOpacity
        key={preset.id}
        style={styles.chip}
        onPress={() => onPressPreset(preset)}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`${preset.title}. ${preset.subtitle}`}
      >
        <View style={[styles.accent, { backgroundColor: preset.accentColor }]} />
        <Text style={styles.title}>{preset.title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {preset.subtitle}
        </Text>
        <View style={[styles.cta, { backgroundColor: preset.accentColor }]}>
          <Text style={styles.ctaText}>Start</Text>
          <Icon name="arrow-forward" size={14} color="#FFFFFF" />
        </View>
      </TouchableOpacity>
    ))}
  </View>
)

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  chip: {
    flex: 1,
    backgroundColor: YogaTheme.surface,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 3,
  },
  title: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 17,
    color: YogaTheme.textPrimary,
    marginTop: 4,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    lineHeight: 17,
    marginBottom: 12,
    minHeight: 34,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  ctaText: { fontFamily: HomeFonts.bold, fontSize: 14, color: '#FFFFFF' },
})
