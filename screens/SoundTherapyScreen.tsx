import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { GRID_MAX_WIDTH, useResponsive, webMaxWidth } from '../constants/responsive'
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { Audio } from 'expo-av'
import { HomeEveningBackdrop } from '../components/home/HomeEveningBackdrop'
import { tabBarFloatingBottomInset } from '../constants/TabTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { SOUND_COVER_IMAGES } from '../data/soundTherapy'
import { useListenEssentials } from '../hooks/useListenEssentials'
import type { MainStackParamList } from '../types'
import { saveBreatheSettings } from '../services/breathe/breatheSettings'
import { Icon } from '../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'SoundTherapy'>
}

const COVER_KEYS = [
  'rocks',
  'meditate3',
  'meditate5',
  'tea',
  'meditate1',
  'sleep',
  'meditate2',
  'sleep2',
  'meditate4',
  'love',
  'meditate6',
  'rocks',
  'tea',
]

const VOLUMES = [
  { id: 'soft', label: 'Soft', value: 0.45 },
  { id: 'medium', label: 'Medium', value: 0.7 },
  { id: 'full', label: 'Full', value: 1 },
]

export default function SoundTherapyScreen(_props: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets)
  const { gridColumns } = useResponsive()
  const { catalog } = useListenEssentials()

  const [playingId, setPlayingId] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [volume, setVolume] = useState(0.7)
  const soundRef = useRef<Audio.Sound | null>(null)

  const scapes = useMemo(
    () =>
      catalog.ambient.map((a, i) => ({
        id: a.id,
        title: a.title,
        url: a.audioUrl,
        cover: SOUND_COVER_IMAGES[COVER_KEYS[i % COVER_KEYS.length]],
      })),
    [catalog.ambient]
  )

  const stop = useCallback(async () => {
    const s = soundRef.current
    soundRef.current = null
    setPlayingId(null)
    if (s) {
      try {
        await s.stopAsync()
        await s.unloadAsync()
      } catch {
        // already released
      }
    }
  }, [])

  useEffect(() => {
    void Audio.setAudioModeAsync({ playsInSilentModeIOS: true, staysActiveInBackground: false })
    return () => {
      void stop()
    }
  }, [stop])

  const toggle = useCallback(
    async (id: string, url: string) => {
      if (playingId === id) {
        await stop()
        return
      }
      await stop()
      setLoadingId(id)
      try {
        const { sound } = await Audio.Sound.createAsync(
          { uri: url },
          { isLooping: true, volume, shouldPlay: true }
        )
        soundRef.current = sound
        setPlayingId(id)
        // Save as the breathing background so breathing sessions use this track
        const title = scapes.find((s) => s.id === id)?.title ?? id
        void saveBreatheSettings({
          selectedSoundscapeId: id,
          selectedSoundscapeUrl: url,
          selectedSoundscapeTitle: title,
        })
      } catch {
        setPlayingId(null)
      } finally {
        setLoadingId(null)
      }
    },
    [playingId, stop, volume]
  )

  const changeVolume = useCallback(async (v: number) => {
    setVolume(v)
    try {
      await soundRef.current?.setVolumeAsync(v)
    } catch {
      // ignore
    }
  }, [])

  const playingTitle = scapes.find((s) => s.id === playingId)?.title

  return (
    <View style={styles.root}>
      <HomeEveningBackdrop />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[
            styles.scroll,
            webMaxWidth(GRID_MAX_WIDTH),
            { paddingBottom: scrollBottom },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.eyebrow}>SOUNDSCAPES</Text>
          <Text style={styles.title}>Sound studio</Text>
          <Text style={styles.sub}>
            Real recorded atmospheres — rain, waves, fireside. Press one and keep working.
          </Text>

          <View style={styles.grid}>
            {scapes.map((s) => {
              const isPlaying = playingId === s.id
              const isLoading = loadingId === s.id
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[
                    styles.card,
                    gridColumns === 3 && styles.cardThreeUp,
                    isPlaying && styles.cardOn,
                  ]}
                  onPress={() => void toggle(s.id, s.url)}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isPlaying }}
                  accessibilityLabel={isPlaying ? `Stop ${s.title}` : `Play ${s.title} soundscape`}
                >
                  {s.cover ? (
                    <Image source={s.cover} style={styles.cardImage} resizeMode="cover" />
                  ) : null}
                  <View style={[styles.cardScrim, isPlaying && styles.cardScrimOn]} />
                  <View style={styles.cardBody}>
                    <View
                      style={[
                        styles.playBadge,
                        isPlaying && styles.playBadgeOn,
                        !isPlaying && !isLoading && styles.playBadgePlay,
                      ]}
                    >
                      <Icon
                        name={isLoading ? 'ellipsis-horizontal' : isPlaying ? 'pause' : 'play'}
                        size={14}
                        color={PraaniTheme.ink}
                      />
                    </View>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {s.title}
                    </Text>
                  </View>
                </TouchableOpacity>
              )
            })}
          </View>

          <View style={styles.volumeRow}>
            <Text style={styles.volumeLabel}>Volume</Text>
            <View style={styles.volumeChips}>
              {VOLUMES.map((v) => (
                <TouchableOpacity
                  key={v.id}
                  style={[styles.volChip, Math.abs(volume - v.value) < 0.01 && styles.volChipOn]}
                  onPress={() => void changeVolume(v.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: Math.abs(volume - v.value) < 0.01 }}
                >
                  <Text
                    style={[
                      styles.volChipText,
                      Math.abs(volume - v.value) < 0.01 && styles.volChipTextOn,
                    ]}
                  >
                    {v.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Text style={styles.hint}>
            Loops until you stop it. The track you play here also plays during breathing sessions
            when Background music is on.
          </Text>
        </ScrollView>
      </SafeAreaView>

      {playingId ? (
        <View style={[styles.nowPlaying, { bottom: scrollBottom - 8 }]}>
          <View style={styles.nowDot} />
          <Text style={styles.nowText} numberOfLines={1}>
            {playingTitle}
          </Text>
          <TouchableOpacity
            onPress={() => void stop()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Stop sound"
          >
            <Icon name="stop-circle" size={26} color={PraaniTheme.primary} />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: PraaniTheme.primary,
    marginTop: 14,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 34,
    color: '#FFFFFF',
    letterSpacing: -0.6,
    marginTop: 6,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: 'rgba(251, 246, 236, 0.74)',
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47.8%',
    height: 110,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardThreeUp: {
    width: '31.8%',
  },
  cardOn: {
    borderColor: PraaniTheme.primary,
  },
  cardImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  cardScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11,20,18,0.52)',
  },
  cardScrimOn: {
    backgroundColor: 'rgba(11,20,18,0.32)',
  },
  cardBody: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  playBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: PraaniTheme.primary,
    borderWidth: 1,
    borderColor: PraaniTheme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBadgePlay: {
    paddingLeft: 2,
  },
  playBadgeOn: {
    backgroundColor: PraaniTheme.card,
    borderColor: PraaniTheme.card,
  },
  cardTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  volumeLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#C9CCDA',
  },
  volumeChips: { flexDirection: 'row', gap: 8 },
  volChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  volChipOn: {
    backgroundColor: 'rgba(30, 107, 87, 0.14)',
    borderColor: PraaniTheme.primary,
  },
  volChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(251, 246, 236, 0.46)',
  },
  volChipTextOn: { color: PraaniTheme.primary },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(251, 246, 236, 0.74)',
    lineHeight: 18,
    marginTop: 14,
  },
  nowPlaying: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.primary,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  nowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PraaniTheme.primary,
  },
  nowText: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#FBF6EC',
  },
})
