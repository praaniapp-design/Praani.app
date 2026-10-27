import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import BreatheTheme from '../../constants/BreatheTheme'
import type { QuickStartPreset } from '../../data/breathingTechniques'
import { Icon } from '../ui/Icon'

type Props = {
  presets: QuickStartPreset[]
  onPressPreset: (preset: QuickStartPreset) => void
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
        <View style={styles.surface}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {preset.id === 'coherent-60' ? '1 min' : preset.id === 'box-120' ? '2 min' : '2 min'}
            </Text>
          </View>
          <Text style={styles.title}>{preset.title}</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {preset.subtitle}
          </Text>
          <View style={styles.cta}>
            <Icon name="play" size={12} color="#EEF3EE" style={styles.playIcon} />
            <Text style={styles.ctaText}>Start</Text>
          </View>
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
    marginBottom: 12,
  },
  chip: {
    flex: 1,
    borderRadius: BreatheTheme.radius.lg,
    overflow: 'visible',
    ...BreatheTheme.shadows.card,
  },
  surface: {
    padding: 16,
    minHeight: 148,
    justifyContent: 'space-between',
    backgroundColor: BreatheTheme.cardBackground,
    borderWidth: 1,
    borderColor: BreatheTheme.border,
    borderRadius: BreatheTheme.radius.lg,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  badgeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.forest,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 18,
    color: BreatheTheme.text,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheTheme.textSecondary,
    lineHeight: 18,
    flex: 1,
    marginBottom: 14,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: BreatheTheme.accent,
  },
  playIcon: { marginLeft: 1 },
  ctaText: { fontFamily: HomeFonts.bold, fontSize: 16, color: '#0B1411' },
})
