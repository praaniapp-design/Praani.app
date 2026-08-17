import React, { useEffect, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import YogaTheme from '../constants/YogaTheme'
import { displaySessionTitle } from '../utils/displaySessionText'
import { useListenEssentials } from '../hooks/useListenEssentials'
import {
  DEFAULT_BG_VOLUME,
  getBackgroundVolume,
  getSelectedBackgroundSound,
  setBackgroundVolume,
  setSelectedBackgroundSound,
} from '../services/medito/meditoBackgroundPrefs'
import type { MeditoBackgroundSound } from '../types/medito'
import type { MainStackParamList } from '../types'
import { HomeFonts } from '../constants/HomeTypography'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoBackgroundSounds'>
}

export const MeditoBackgroundSoundsScreen: React.FC<Props> = ({ navigation }) => {
  const { catalog } = useListenEssentials()
  const [selectedId, setSelectedId] = useState<string>('0')
  const [volume, setVolume] = useState(DEFAULT_BG_VOLUME)

  const sounds: MeditoBackgroundSound[] = [
    { id: '0', title: 'None', path: '', duration: 0 },
    ...catalog.ambient.map((a) => ({
      id: a.id,
      title: a.title,
      path: a.audioUrl,
      duration: a.durationMs ?? 0,
    })),
  ]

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
      <ScreenScrollView>
        <Text style={styles.title}>{ListenLibraryCopy.ambientLayerTitle}</Text>
        <Text style={styles.sub}>{ListenLibraryCopy.ambientLayerSub}</Text>

        {sounds.map((sound) => (
          <TouchableOpacity
            key={sound.id}
            style={[styles.row, selectedId === sound.id && styles.rowSelected]}
            onPress={() => handleSelect(sound)}
          >
            <Text style={styles.rowTitle}>{displaySessionTitle(sound.title)}</Text>
            {selectedId === sound.id ? <Text style={styles.check}>✓</Text> : null}
          </TouchableOpacity>
        ))}

        <View style={styles.volumeBlock}>
          <Text style={styles.volumeLabel}>Volume</Text>
          <View style={styles.volumeRow}>
            {[0.15, 0.25, 0.35, 0.5, 0.65].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.volChip, Math.abs(volume - v) < 0.01 && styles.volChipOn]}
                onPress={() => handleVolumeChange(v)}
              >
                <Text
                  style={[styles.volChipText, Math.abs(volume - v) < 0.01 && styles.volChipTextOn]}
                >
                  {Math.round(v * 100)}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      </ScreenScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: '#FFFFFF',
    paddingHorizontal: YogaTheme.spacing.lg,
    marginTop: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginTop: 4,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 8,
    padding: 14,
    borderRadius: YogaTheme.radius.md,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  rowSelected: {
    borderColor: YogaTheme.accent,
    backgroundColor: YogaTheme.accentSoft,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: YogaTheme.text,
  },
  check: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: YogaTheme.accent,
  },
  volumeBlock: {
    marginTop: 24,
    paddingHorizontal: YogaTheme.spacing.lg,
  },
  volumeLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginBottom: 10,
  },
  volumeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  volChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.pill,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.surface,
  },
  volChipOn: {
    backgroundColor: YogaTheme.accent,
    borderColor: YogaTheme.accent,
  },
  volChipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.text,
  },
  volChipTextOn: { color: '#fff' },
  doneBtn: {
    margin: YogaTheme.spacing.lg,
    marginTop: 32,
    padding: 16,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.accent,
    alignItems: 'center',
  },
  doneText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#fff',
  },
})
