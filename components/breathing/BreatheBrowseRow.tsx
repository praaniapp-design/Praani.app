import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import BreatheTheme from '../../constants/BreatheTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { LEVEL_LABELS } from '../../data/breathingTechniques'
import type { BreathingTechnique } from '../../data/breathingTechniques'
import { Icon } from '../ui/Icon'

type Props = {
  technique: BreathingTechnique
  onPress: () => void
  locked?: boolean
}

export const BreatheBrowseRow: React.FC<Props> = ({ technique, onPress, locked }) => (
  <TouchableOpacity
    style={styles.row}
    onPress={onPress}
    activeOpacity={0.7}
    accessibilityRole="button"
    accessibilityLabel={technique.name}
  >
    <Image source={technique.image} style={styles.thumb} resizeMode="cover" />
    <View style={styles.text}>
      <Text style={styles.name}>{technique.name}</Text>
      <View style={styles.metaRow}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{LEVEL_LABELS[technique.level]}</Text>
        </View>
        <Text style={styles.benefit} numberOfLines={2}>
          {technique.benefit}
        </Text>
      </View>
    </View>
    {locked ? (
      <Icon name="lock-closed" size={18} color={BreatheTheme.textMuted} />
    ) : (
      <Icon name="chevron-forward" size={20} color={BreatheTheme.textMuted} />
    )}
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: BreatheTheme.borderLight,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: BreatheTheme.radius.sm,
    backgroundColor: BreatheTheme.surface,
  },
  text: { flex: 1, minWidth: 0, gap: 4 },
  name: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: BreatheTheme.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    flexShrink: 0,
    backgroundColor: BreatheTheme.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BreatheTheme.radius.pill,
  },
  pillText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: HomeStudioTheme.leaf,
  },
  benefit: {
    flex: 1,
    minWidth: 0,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: BreatheTheme.textSecondary,
  },
})
