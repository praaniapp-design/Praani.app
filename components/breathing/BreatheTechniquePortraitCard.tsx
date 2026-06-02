import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import BreatheTheme from '../../constants/BreatheTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { LEVEL_LABELS } from '../../data/breathingTechniques'
import type { BreathingTechnique } from '../../data/breathingTechniques'

type Props = {
  technique: BreathingTechnique
  onPress: () => void
  locked?: boolean
  width?: number
}

const CARD_WIDTH = 140

export const BreatheTechniquePortraitCard: React.FC<Props> = ({
  technique,
  onPress,
  locked = false,
  width = CARD_WIDTH,
}) => (
  <TouchableOpacity
    style={[styles.card, { width }]}
    onPress={onPress}
    activeOpacity={0.92}
    accessibilityRole="button"
    accessibilityLabel={technique.name}
  >
    <View style={styles.imageFrame}>
      <Image source={technique.image} style={styles.image} resizeMode="cover" />
      {locked ? (
        <View style={styles.lock}>
          <Ionicons name="lock-closed" size={12} color="#fff" />
        </View>
      ) : null}
      <View style={styles.levelBadge}>
        <Text style={styles.levelText}>{LEVEL_LABELS[technique.level]}</Text>
      </View>
    </View>
    <Text style={styles.title} numberOfLines={2}>
      {technique.name}
    </Text>
    <Text style={styles.benefit} numberOfLines={2}>
      {technique.benefit}
    </Text>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  card: { marginRight: 12 },
  imageFrame: {
    aspectRatio: 4 / 5,
    borderRadius: BreatheTheme.radius.md,
    overflow: 'hidden',
    backgroundColor: BreatheTheme.surface,
    marginBottom: 8,
  },
  image: { width: '100%', height: '100%' },
  lock: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.7)',
    borderRadius: BreatheTheme.radius.pill,
    padding: 6,
  },
  levelBadge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BreatheTheme.radius.pill,
  },
  levelText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: BreatheTheme.accentPurple,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: BreatheTheme.text,
    lineHeight: 18,
  },
  benefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: BreatheTheme.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
})
