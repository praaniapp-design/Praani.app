import React, { useState } from 'react'
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import type { DifficultyRank } from '../data/yoga-types'
import { YOGA_COLLECTIONS } from '../data/yoga-data'
import { generateSequence } from '../engine/sequenceGenerator'
import YogaTheme from '../constants/YogaTheme'
import type { MainStackParamList } from '../types'

import { useContentAccess } from '../hooks/useContentAccess'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaSessionBuilder'>
}

const DURATIONS = [5, 8, 10, 15, 20, 30] as const
const RANKS: { label: string; value: DifficultyRank }[] = [
  { label: 'Beginner', value: 0 },
  { label: 'Intermediate', value: 1 },
  { label: 'Advanced', value: 2 },
]

export const YogaSessionBuilderScreen: React.FC<Props> = ({ navigation }) => {
  const { tryCustomYogaSession } = useContentAccess()
  const [durationMinutes, setDurationMinutes] = useState<typeof DURATIONS[number]>(15)
  const [difficultyRank, setDifficultyRank] = useState<DifficultyRank>(0)
  const [collectionId, setCollectionId] = useState<string>(YOGA_COLLECTIONS[0].id)

  const onGenerate = () => {
    if (!tryCustomYogaSession()) return
    const sessionKind =
      durationMinutes <= 8 ? 'express' : durationMinutes >= 25 ? 'deep' : 'standard'
    const { sequence, restBetweenPoses, colorAccent, title } = generateSequence({
      durationMinutes,
      difficultyRank,
      collectionId,
      sessionKind,
    })
    navigation.navigate('GuidedSession', {
      customSession: {
        sequence,
        restBetweenPoses,
        colorAccent,
        title,
        durationMinutes,
      },
    })
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Personal session</Text>
        <Text style={styles.sub}>
          Choose a workplace intent, duration, and level. We build a safe flow from the pose graph
          with category-aware timing.
        </Text>

        <Text style={styles.section}>Workplace intent</Text>
        <View style={styles.row}>
          {YOGA_COLLECTIONS.map((col) => (
            <TouchableOpacity
              key={col.id}
              onPress={() => setCollectionId(col.id)}
              style={[styles.chip, collectionId === col.id && styles.chipOn]}
            >
              <Text style={[styles.chipTxt, collectionId === col.id && styles.chipTxtOn]}>
                {col.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>Duration</Text>
        <View style={styles.row}>
          {DURATIONS.map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => setDurationMinutes(m)}
              style={[styles.chip, durationMinutes === m && styles.chipOn]}
            >
              <Text style={[styles.chipTxt, durationMinutes === m && styles.chipTxtOn]}>
                {m} min
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>Level</Text>
        <View style={styles.row}>
          {RANKS.map((r) => (
            <TouchableOpacity
              key={r.value}
              onPress={() => setDifficultyRank(r.value)}
              style={[styles.chip, difficultyRank === r.value && styles.chipOn]}
            >
              <Text style={[styles.chipTxt, difficultyRank === r.value && styles.chipTxtOn]}>
                {r.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.cta} onPress={onGenerate}>
          <Text style={styles.ctaText}>Generate & start</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  scroll: { padding: YogaTheme.spacing.lg, paddingBottom: 48 },
  backBtn: { marginBottom: 16 },
  backText: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600' },
  title: { fontSize: 28, fontWeight: '700', color: YogaTheme.text, marginBottom: 8 },
  sub: { fontSize: 15, color: YogaTheme.textSecondary, lineHeight: 22, marginBottom: 28 },
  section: {
    fontSize: 12,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.border,
  },
  chipOn: { backgroundColor: YogaTheme.accent, borderColor: YogaTheme.accent },
  chipTxt: { color: YogaTheme.textSecondary, fontWeight: '600' },
  chipTxtOn: { color: '#fff' },
  cta: {
    marginTop: 12,
    backgroundColor: YogaTheme.accent,
    paddingVertical: 16,
    borderRadius: YogaTheme.radius.pill,
    alignItems: 'center',
  },
  ctaText: { color: '#fff', fontSize: 17, fontWeight: '700' },
})
