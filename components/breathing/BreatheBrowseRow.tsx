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
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
    <Image source={technique.image} style={styles.thumb} resizeMode="cover" />
    <View style={styles.text}>
      <View style={styles.titleRow}>
        <Text style={styles.name} numberOfLines={1}>
          {technique.name}
        </Text>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{LEVEL_LABELS[technique.level]}</Text>
        </View>
      </View>
      <Text style={styles.benefit} numberOfLines={1}>
        {technique.benefit}
      </Text>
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
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: {
    flex: 1,
    fontFamily: DisplayFonts.semiBold,
    fontSize: 16,
    color: BreatheTheme.textPrimary,
  },
  pill: {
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
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheTheme.textSecondary,
  },
})
