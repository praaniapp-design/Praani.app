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
      <Ionicons name="lock-closed" size={18} color="#8A97A8" />
    ) : (
      <Ionicons name="chevron-forward" size={20} color="#8A97A8" />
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
    borderBottomColor: 'rgba(21, 34, 56, 0.06)',
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#E8EDF3',
  },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: '#152238',
  },
  pill: {
    backgroundColor: '#F0EEFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  pillText: { fontFamily: HomeFonts.bold, fontSize: 10, color: '#5B4FCF' },
  benefit: { fontFamily: HomeFonts.medium, fontSize: 13, color: '#5C6B7E' },
})
