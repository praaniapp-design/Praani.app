import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { HomeFonts } from '../../constants/HomeTypography'
import BreatheTheme from '../../constants/BreatheTheme'
import type { QuickStartPreset } from '../../data/breathingTechniques'
import { Icon } from '../ui/Icon'

type Props = {
  presets: QuickStartPreset[]
  onPressPreset: (preset: QuickStartPreset) => void
}

const GRADIENTS: Record<string, [string, string]> = {
  'coherent-60': ['#0D9488', '#1A4B7A'],
  'box-120': ['#5B4FCF', '#312E81'],
  'deep-calm-120': ['#1A4B7A', '#0D9488'],
}

function gradientFor(preset: QuickStartPreset): [string, string] {
  return GRADIENTS[preset.id] ?? [preset.accentColor, BreatheTheme.accent]
}

export const BreatheQuickStartRow: React.FC<Props> = ({ presets, onPressPreset }) => (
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
        <LinearGradient
          colors={gradientFor(preset)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <Text style={styles.title}>{preset.title}</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {preset.subtitle}
          </Text>
          <View style={styles.cta}>
            <Text style={styles.ctaText}>Start</Text>
            <Icon name="arrow-forward" size={14} color="#fff" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    ))}
  </View>
)

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  chip: {
    flex: 1,
    borderRadius: BreatheTheme.radius.lg,
    overflow: 'hidden',
    ...BreatheTheme.shadows.card,
  },
  gradient: {
    padding: 16,
    minHeight: 132,
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 20,
    color: '#FFFFFF',
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
    lineHeight: 18,
    flex: 1,
    marginBottom: 14,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: BreatheTheme.radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  ctaText: { fontFamily: HomeFonts.bold, fontSize: 13, color: '#fff' },
})
