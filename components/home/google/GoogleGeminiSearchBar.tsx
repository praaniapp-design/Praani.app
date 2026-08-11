import { LinearGradient } from 'expo-linear-gradient'
import React, { useState } from 'react'
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import * as Haptics from 'expo-haptics'
import { HomeFonts } from '../../../constants/HomeTypography'
import { Icon } from '../../ui/Icon'

type Props = {
  onSelectIntent?: (intent: string) => void
}

const QUICK_INTENTS = [
  { id: 'focus', label: '🧠 Deep Focus', color: '#8AB4F8' },
  { id: 'breath', label: '🫁 3-Min Calm', color: '#5CE1E6' },
  { id: 'stretch', label: '🧘 Desk Stretch', color: '#818CF8' },
  { id: 'sleep', label: '💤 Night Wind-down', color: '#C084FC' },
]

export function GoogleGeminiSearchBar({
  onSelectIntent,
}: Props): React.ReactElement {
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
            'rgba(66, 133, 244, 0.4)',
            'rgba(234, 67, 53, 0.3)',
            'rgba(251, 188, 5, 0.3)',
            'rgba(52, 168, 83, 0.4)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBorder}
        >
          <View style={styles.innerField}>
            <View style={styles.geminiStarWrap}>
              <Icon name="sparkles" size={16} color="#4285F4" />
            </View>

            <Text style={styles.placeholderText}>
              Ask Gemini: How do you want to feel right now?
            </Text>

            <View style={styles.voiceMicBtn}>
              <Icon name="pulse-outline" size={14} color="#8AB4F8" />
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
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {chip.label}
              </Text>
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
    backgroundColor: '#121826',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  geminiStarWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(66, 133, 244, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  voiceMicBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  chipActive: {
    backgroundColor: 'rgba(66, 133, 244, 0.2)',
    borderColor: 'rgba(66, 133, 244, 0.5)',
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#9CA3AF',
  },
  chipTextActive: {
    color: '#8AB4F8',
  },
})
