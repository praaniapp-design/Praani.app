import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { GRID_MAX_WIDTH, webMaxWidth } from '../constants/responsive'
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { Audio } from 'expo-av'
import { tabBarFloatingBottomInset } from '../constants/TabTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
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

type Soundscape = {
  id: string
  title: string
  url: string
  cover: (typeof SOUND_COVER_IMAGES)[keyof typeof SOUND_COVER_IMAGES] | undefined
}

export default function SoundTherapyScreen(_props: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 12)
  const { catalog } = useListenEssentials()

  const [playingId, setPlayingId] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [playbackError, setPlaybackError] = useState<string | null>(null)
  const [volume, setVolume] = useState(0.7)
  const soundRef = useRef<Audio.Sound | null>(null)

  const scapes = useMemo<Soundscape[]>(
    () =>
      catalog.ambient.map((a, i) => ({
        id: a.id,
        title: a.title,
        url: a.audioUrl,
        cover: SOUND_COVER_IMAGES[COVER_KEYS[i % COVER_KEYS.length]],
      })),
    [catalog.ambient]
  )

  const activeScape = useMemo(
    () => scapes.find((s) => s.id === playingId) ?? null,
    [playingId, scapes]
  )
  const activeIndex = Math.max(
    0,
    scapes.findIndex((s) => s.id === playingId)
  )

  const stop = useCallback(async () => {
    const s = soundRef.current
    soundRef.current = null
    setPlayingId(null)
    setLoadingId(null)
    if (s) {
      try {
        await s.stopAsync()
        await s.unloadAsync()
      } catch {
        // already released
      }
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      return () => {
        void stop()
      }
    }, [stop])
  )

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
      setPlaybackError(null)
      setLoadingId(id)
      try {
        const { sound } = await Audio.Sound.createAsync(
          { uri: url },
          { isLooping: true, volume, shouldPlay: true }
        )
        soundRef.current = sound
        setPlayingId(id)
        const title = scapes.find((s) => s.id === id)?.title ?? id
        void saveBreatheSettings({
          selectedSoundscapeId: id,
          selectedSoundscapeUrl: url,
          selectedSoundscapeTitle: title,
        })
      } catch {
        setPlayingId(null)
        setPlaybackError('Could not play this soundscape. Check your connection and try again.')
      } finally {
        setLoadingId(null)
      }
    },
    [playingId, stop, volume, scapes]
  )

  const changeVolume = useCallback(async (v: number) => {
    setVolume(v)
    try {
      await soundRef.current?.setVolumeAsync(v)
    } catch {
      // ignore
    }
  }, [])

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[PraaniTheme.canvas, '#F6F1EA', PraaniTheme.canvas]}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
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
          <View style={styles.header}>
            <Text style={styles.title}>Sounds</Text>
            <Text style={styles.sub}>Loops to play under your work: focus, calm, sleep.</Text>
          </View>

          {playbackError ? (
            <Text style={styles.playbackError} accessibilityRole="alert">
              {playbackError}
            </Text>
          ) : null}

          {activeScape ? (
            <View style={styles.playerCard}>
              <View style={styles.playerTop}>
                <LinearGradient
                  colors={[
                    SCAPE_ART[activeIndex % SCAPE_ART.length][0],
                    SCAPE_ART[activeIndex % SCAPE_ART.length][1],
                  ]}
                  style={styles.playerArt}
                />
                <View style={styles.playerMeta}>
                  <Text style={styles.playerEyebrow}>NOW PLAYING</Text>
                  <Text style={styles.playerTitle} numberOfLines={2}>
                    {activeScape.title}
                  </Text>
                  <Text style={styles.playerHint}>Loops until you pause</Text>
                </View>
                <Pressable
                  onPress={() => void stop()}
                  style={({ pressed }) => [styles.playerStop, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel="Pause sound"
                >
                  <Icon name="pause" size={22} color="#FFFFFF" />
                </Pressable>
              </View>

              <View style={styles.volumeBlock}>
                <Text style={styles.volumeLabel}>Volume</Text>
                <View style={styles.volumeChips}>
                  {VOLUMES.map((v) => {
                    const on = Math.abs(volume - v.value) < 0.01
                    return (
                      <Pressable
                        key={v.id}
                        style={[styles.volChip, on && styles.volChipOn]}
                        onPress={() => void changeVolume(v.value)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on }}
                      >
                        <Text style={[styles.volChipText, on && styles.volChipTextOn]}>
                          {v.label}
                        </Text>
                      </Pressable>
                    )
                  })}
                </View>
              </View>
            </View>
          ) : null}

          <Text style={styles.sectionLabel}>All sounds</Text>

          <View style={styles.grid}>
            {scapes.map((sc, i) => {
              const isPlaying = playingId === sc.id
              const isLoading = loadingId === sc.id
              const [c1, c2, glow] = SCAPE_ART[i % SCAPE_ART.length]
              return (
                <Pressable
                  key={sc.id}
                  style={({ pressed }) => [
                    styles.tile,
                    isPlaying && styles.tileOn,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => void toggle(sc.id, sc.url)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isPlaying }}
                  accessibilityLabel={isPlaying ? `Pause ${sc.title}` : `Play ${sc.title}`}
                >
                  <LinearGradient
                    colors={[c1, c2]}
                    start={{ x: 0.1, y: 0 }}
                    end={{ x: 0.9, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={[styles.tileGlow, { backgroundColor: glow }]} pointerEvents="none" />
                  <View style={[styles.tileGlow2, { borderColor: glow }]} pointerEvents="none" />
                  <View style={[styles.tilePlay, isPlaying && styles.tilePlayOn]}>
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Icon
                        name={isPlaying ? 'pause' : 'play'}
                        size={15}
                        color="#FFFFFF"
                        style={!isPlaying ? styles.playNudge : undefined}
                      />
                    )}
                  </View>
                  <View style={styles.tileCopy}>
                    <Text style={styles.tileTitle} numberOfLines={2}>
                      {sc.title}
                    </Text>
                    <Text style={styles.tileSub}>
                      {isLoading ? 'Loading…' : isPlaying ? 'Playing · loops' : 'Loop'}
                    </Text>
                  </View>
                </Pressable>
              )
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const PLAY_FILL = PraaniTheme.primary

/** Abstract art per loop (no stock people): [top, bottom, glow]. Forest-led, one warm accent. */
const SCAPE_ART: [string, string, string][] = [
  ['#38515A', '#16262B', 'rgba(150,196,214,.40)'], // rain
  ['#2E5961', '#10282C', 'rgba(140,214,210,.38)'], // waves
  ['#2F5E4E', '#0F2A22', 'rgba(159,208,176,.40)'], // river
  ['#6A4630', '#24150E', 'rgba(232,170,110,.42)'], // fireplace
  ['#4A5A48', '#1A2419', 'rgba(214,224,170,.34)'], // chimes
  ['#4B4A63', '#1B1A2A', 'rgba(190,180,230,.34)'],
  ['#3F5B50', '#14241E', 'rgba(200,230,210,.34)'],
  ['#5A4E3E', '#211B14', 'rgba(230,200,150,.34)'],
  ['#3E5A3A', '#142212', 'rgba(190,230,160,.34)'],
  ['#2B3C55', '#0E1626', 'rgba(150,170,230,.36)'],
  ['#4A4A4A', '#1A1A1A', 'rgba(220,220,220,.26)'],
  ['#36505E', '#122028', 'rgba(170,210,230,.34)'],
]

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 32,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    lineHeight: 38,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 21,
    marginTop: 4,
  },
  playbackError: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(180, 50, 50, 0.1)',
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#8B2E2E',
    textAlign: 'center',
  },
  playerCard: {
    borderRadius: HomeStudioTheme.cardRadius,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    padding: 14,
    marginBottom: 24,
    ...PraaniTheme.shadowCard,
  },
  playerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playerArt: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: '#EDE7DD',
  },
  playerArtFallback: {
    backgroundColor: HomeStudioTheme.muted,
  },
  playerMeta: {
    flex: 1,
    minWidth: 0,
  },
  playerEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: PraaniTheme.primary,
    marginBottom: 4,
  },
  playerTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  playerHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 2,
  },
  playerStop: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PLAY_FILL,
  },
  volumeBlock: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: PraaniTheme.border,
  },
  volumeLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginBottom: 10,
  },
  volumeChips: {
    flexDirection: 'row',
    gap: 8,
  },
  volChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.canvas,
  },
  volChipOn: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderColor: PraaniTheme.primary,
  },
  volChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.sub,
  },
  volChipTextOn: {
    color: PraaniTheme.primary,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: HomeStudioTheme.textMuted,
    marginBottom: 10,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: {
    width: '48.4%',
    aspectRatio: 1.08,
    borderRadius: 22,
    overflow: 'hidden',
    padding: 14,
    justifyContent: 'flex-end',
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 12px 28px rgba(26,43,37,.16), inset 0 1px 0 rgba(255,255,255,.10)',
        } as object)
      : {
          shadowColor: '#1A2B25',
          shadowOpacity: 0.16,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 3,
        }),
  },
  tileOn: { borderWidth: 1.5, borderColor: 'rgba(255,255,255,.55)' },
  tileGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    top: -26,
    left: -20,
    opacity: 0.9,
    ...(Platform.OS === 'web' ? ({ filter: 'blur(18px)' } as object) : {}),
  },
  tileGlow2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    right: -60,
    bottom: -70,
    borderWidth: StyleSheet.hairlineWidth,
    opacity: 0.8,
  },
  tilePlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,.14)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,.35)',
  },
  tilePlayOn: { backgroundColor: 'rgba(255,255,255,.28)' },
  tileCopy: {},
  tileTitle: {
    color: '#FFFBF6',
    fontFamily: DisplayFonts.regular,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.2,
    paddingRight: 8,
  },
  tileSub: {
    color: 'rgba(255,251,246,.66)',
    fontFamily: HomeFonts.medium,
    fontSize: 11.5,
    marginTop: 2,
    letterSpacing: 0.4,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  rowOn: {
    borderColor: HomeStudioTheme.accentLine,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  rowArt: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#EDE7DD',
  },
  rowArtFallback: {
    backgroundColor: HomeStudioTheme.muted,
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  rowTitleOn: {
    color: PraaniTheme.primary,
  },
  rowSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 2,
  },
  rowAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.accentWash,
  },
  rowActionOn: {
    backgroundColor: PLAY_FILL,
  },
  playNudge: {
    marginLeft: 2,
  },
  pressed: {
    opacity: Platform.OS === 'web' ? 0.92 : 0.88,
  },
})
