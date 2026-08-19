import { LinearGradient } from 'expo-linear-gradient'
import React, { useState } from 'react'
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { HomeFonts } from '../../../constants/HomeTypography'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  onSelectIntent?: (intent: string) => void
}

const QUICK_INTENTS = [
  { id: 'focus', label: '🧠 Deep Focus', color: '#2E5E4E' },
  { id: 'breath', label: '🫁 3-Min Calm', color: '#2E5E4E' },
  { id: 'stretch', label: '🧘 Desk Stretch', color: '#2E5E4E' },
  { id: 'sleep', label: '💤 Night Wind-down', color: '#2E5E4E' },
]

export function GoogleGeminiSearchBar({ onSelectIntent }: Props): React.ReactElement {
  const [selectedIntent, setSelectedIntent] = useState<string | null>(null)

  const handleChipPress = (id: string) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    const next = selectedIntent === id ? null : id
    setSelectedIntent(next)
    if (next) {
      onSelectIntent?.(next)
    }
  }

  return (
    <View style={styles.container}>
      {/* ── Glowing Gemini Search Field ───────────────────── */}
      <View style={styles.searchBorder}>
        <LinearGradient
          colors={[
            'rgba(46, 94, 78, 0.2)',
            'rgba(46, 94, 78, 0.12)',
            'rgba(46, 94, 78, 0.12)',
            'rgba(46, 94, 78, 0.2)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBorder}
        >
          <View style={styles.innerField}>
            <View style={styles.geminiStarWrap}>
              <Icon name="sparkles" size={16} color={PraaniTheme.primary} />
            </View>

            <Text style={styles.placeholderText}>
              Ask Gemini: How do you want to feel right now?
            </Text>

            <View style={styles.voiceMicBtn}>
              <Icon name="pulse-outline" size={14} color={PraaniTheme.primary} />
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* ── Quick Intent Filter Chips ─────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {QUICK_INTENTS.map((chip) => {
          const active = selectedIntent === chip.id
          return (
            <TouchableOpacity
              key={chip.id}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => handleChipPress(chip.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{chip.label}</Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  searchBorder: {
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 10,
  },
  gradientBorder: {
    padding: 1.5,
    borderRadius: 24,
  },
  innerField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PraaniTheme.card,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  geminiStarWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
  },
  voiceMicBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsScroll: {
    gap: 8,
    paddingHorizontal: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  chipActive: {
    backgroundColor: PraaniTheme.primaryLight,
    borderColor: PraaniTheme.primary,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.sub,
  },
  chipTextActive: {
    color: PraaniTheme.primary,
  },
})
