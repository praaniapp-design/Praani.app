import React, { useEffect, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoLoadingError } from '../components/medito/MeditoLoadingError'
import YogaTheme from '../constants/YogaTheme'
import { useMeditoAuth, useMeditoBackgroundSounds } from '../hooks'
import {
  DEFAULT_BG_VOLUME,
  getBackgroundVolume,
  getSelectedBackgroundSound,
  setBackgroundVolume,
  setSelectedBackgroundSound,
} from '../services/medito/meditoBackgroundPrefs'
import type { MeditoBackgroundSound } from '../types/medito'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoBackgroundSounds'>
}

export const MeditoBackgroundSoundsScreen: React.FC<Props> = ({ navigation }) => {
  const { isReady, isLoading: authLoading, error: authError, retry } = useMeditoAuth()
  const { data: sounds, isLoading, error, reload } = useMeditoBackgroundSounds(isReady)
  const [selectedId, setSelectedId] = useState<string>('0')
  const [volume, setVolume] = useState(DEFAULT_BG_VOLUME)

  useEffect(() => {
    ;(async () => {
      const [selected, vol] = await Promise.all([
        getSelectedBackgroundSound(),
        getBackgroundVolume(),
      ])
      setSelectedId(selected?.id ?? '0')
      setVolume(vol)
    })()
  }, [])

  const handleSelect = async (sound: MeditoBackgroundSound) => {
    setSelectedId(sound.id)
    await setSelectedBackgroundSound(sound)
  }

  const handleVolumeChange = async (value: number) => {
    setVolume(value)
    await setBackgroundVolume(value)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Background sounds</Text>
        <Text style={styles.sub}>
          Mix ambient sounds during guided meditations (from Medito API)
        </Text>
      </View>

      <MeditoLoadingError
        isLoading={authLoading || isLoading}
        error={authError ?? error}
        onRetry={() => {
          retry()
          reload()
        }}
      />

      {sounds && !authLoading && !isLoading && (
        <ScreenScrollView contentContainerStyle={styles.scroll}>
          {sounds.map((sound) => (
            <TouchableOpacity
              key={sound.id}
              style={[styles.row, selectedId === sound.id && styles.rowSelected]}
              onPress={() => handleSelect(sound)}
            >
              <Text style={styles.rowTitle}>{sound.title}</Text>
              {selectedId === sound.id ? <Text style={styles.check}>✓</Text> : null}
            </TouchableOpacity>
          ))}

          <Text style={styles.volumeLabel}>Volume</Text>
          <View style={styles.volumeRow}>
            {[0.15, 0.35, 0.55, 0.75].map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.volumeChip,
                  Math.abs(volume - level) < 0.05 && styles.volumeChipActive,
                ]}
                onPress={() => handleVolumeChange(level)}
              >
                <Text
                  style={[
                    styles.volumeChipText,
                    Math.abs(volume - level) < 0.05 && styles.volumeChipTextActive,
                  ]}
                >
                  {level <= 0.2 ? 'Quiet' : level <= 0.4 ? 'Low' : level <= 0.6 ? 'Medium' : 'High'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScreenScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: { padding: YogaTheme.spacing.lg },
  back: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: YogaTheme.text },
  sub: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 6 },
  scroll: { paddingHorizontal: YogaTheme.spacing.lg, paddingBottom: 48 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    marginBottom: 10,
  },
  rowSelected: { borderColor: YogaTheme.accent, backgroundColor: YogaTheme.accentSoft },
  rowTitle: { fontSize: 16, fontWeight: '600', color: YogaTheme.text },
  check: { color: YogaTheme.accent, fontSize: 18, fontWeight: '700' },
  volumeLabel: {
    marginTop: 24,
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  volumeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  volumeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  volumeChipActive: { backgroundColor: YogaTheme.accent, borderColor: YogaTheme.accent },
  volumeChipText: { fontSize: 13, fontWeight: '600', color: YogaTheme.text },
  volumeChipTextActive: { color: '#fff' },
})
