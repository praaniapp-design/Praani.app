import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import BreatheTheme from '../../constants/BreatheTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import type { BreathProgram } from '../../data/breathingTechniques'
import { Icon } from '../ui/Icon'

type Props = {
  program: BreathProgram
  onPress: () => void
}

export const BreatheProgramCard: React.FC<Props> = ({ program, onPress }) => (
  <TouchableOpacity
    style={[styles.card, { borderLeftColor: program.accentColor }]}
    onPress={onPress}
    activeOpacity={0.9}
    accessibilityRole="button"
    accessibilityLabel={`${program.title}. ${program.subtitle}`}
  >
    <Image source={program.image} style={styles.thumb} resizeMode="cover" />
    <View style={styles.body}>
      <Text style={styles.title} numberOfLines={1}>
        {program.title}
      </Text>
      <Text style={styles.subtitle} numberOfLines={2}>
        {program.subtitle}
      </Text>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>{program.durationLabel}</Text>
        <Text style={styles.metaDot}>·</Text>
        <Text style={styles.meta}>{program.steps.length} steps</Text>
      </View>
    </View>
    <Icon name="chevron-forward" size={20} color={BreatheTheme.textMuted} />
  </TouchableOpacity>
)

const CARD_WIDTH = 300

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BreatheTheme.cardBackground,
    borderRadius: BreatheTheme.radius.lg,
    padding: 12,
    marginRight: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: BreatheTheme.borderLight,
    borderLeftWidth: 4,
    ...BreatheTheme.shadows.card,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: BreatheTheme.radius.md,
    backgroundColor: BreatheTheme.surface,
  },
  body: { flex: 1, gap: 2 },
  title: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 17,
    color: BreatheTheme.textPrimary,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: BreatheTheme.textSecondary,
    lineHeight: 16,
    marginBottom: 4,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: BreatheTheme.accent,
  },
  metaDot: { color: BreatheTheme.textMuted, fontSize: 11 },
})
