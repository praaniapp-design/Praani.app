import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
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
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E8EDF3',
    marginBottom: 8,
  },
  image: { width: '100%', height: '100%' },
  lock: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(21, 34, 56, 0.7)',
    borderRadius: 999,
    padding: 6,
  },
  levelBadge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  levelText: { fontFamily: HomeFonts.bold, fontSize: 10, color: '#5B4FCF' },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#152238',
    lineHeight: 18,
  },
  benefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: '#5C6B7E',
    marginTop: 2,
    lineHeight: 15,
  },
})
