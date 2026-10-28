/**
 * Sounds — standalone focus and sleep soundscapes. No voice. One sound at a time; it fades out when you leave
 * this page (audioGuard) or when the timer ends. Each sound has its own painted cover; the now-playing stage is
 * an immersive circle of that art that breathes while it plays, wrapped in the timer ring.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { HealthNote } from '../moment/next/components/Safety'
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { Audio } from 'expo-av'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { GRID_MAX_WIDTH, webMaxWidth } from '../constants/responsive'
import { tabBarFloatingBottomInset } from '../constants/TabTheme'
import Theme from '../constants/theme'
import { PressScale, Text, prefersReducedMotion } from '../components/ds'
import { Icon } from '../components/ui/Icon'
import { soundSource } from '../services/sounds/soundLoops'
import { useListenEssentials } from '../hooks/useListenEssentials'
import { saveBreatheSettings } from '../services/breathe/breatheSettings'
import type { MainStackParamList } from '../types'

const C = Theme.color
const native = Platform.OS !== 'web'

type Props = { navigation: StackNavigationProp<MainStackParamList, 'SoundTherapy'> }

/* eslint-disable @typescript-eslint/no-var-requires */
const ART: Record<string, number> = {
  rain: require('../assets/images/sounds/rain.jpg'),
  waves: require('../assets/images/sounds/waves.jpg'),
  river: require('../assets/images/sounds/river.jpg'),
  fireplace: require('../assets/images/sounds/fireplace.jpg'),
  night: require('../assets/images/sounds/night.jpg'),
  cafe: require('../assets/images/sounds/cafe.jpg'),
  'brown-noise': require('../assets/images/sounds/brown-noise.jpg'),
  calm: require('../assets/images/sounds/calm.jpg'),
  'sleep-monsoon': require('../assets/images/sounds/sleep-monsoon.jpg'),
  'sleep-tide': require('../assets/images/sounds/sleep-tide.jpg'),
  'sleep-hum': require('../assets/images/sounds/sleep-hum.jpg'),
}
/* eslint-enable @typescript-eslint/no-var-requires */

/** Mood line + glow tint per sound. */
const META: Record<string, { line: string; glow: string; group: 'focus' | 'sleep' }> = {
  rain: { line: 'Rain on pines', glow: '#8FD1A8', group: 'focus' },
  cafe: { line: 'Warm, low murmur', glow: '#E9C98B', group: 'focus' },
  'brown-noise': { line: 'Soft, even, deep', glow: '#C9A27A', group: 'focus' },
  river: { line: 'Water over stone', glow: '#BFE3B4', group: 'focus' },
  waves: { line: 'Slow moonlit tide', glow: '#8FC9C1', group: 'sleep' },
  night: { line: 'Crickets, warm air', glow: '#E9C98B', group: 'sleep' },
  fireplace: { line: 'Embers, low crackle', glow: '#F0B36E', group: 'sleep' },
  calm: { line: 'A deep, still hum', glow: '#8FD1A8', group: 'sleep' },
  'sleep-monsoon': { line: '25 min · rain on a hill town', glow: '#8FC9C1', group: 'sleep' },
  'sleep-tide': { line: '25 min · slow night tide', glow: '#8FC9C1', group: 'sleep' },
  'sleep-hum': { line: '25 min · a low, still drone', glow: '#E9C98B', group: 'sleep' },
}
const metaFor = (id: string) =>
  META[id] ?? { line: 'Ambient loop', glow: C.accent, group: 'focus' as const }

const TIMERS: (number | null)[] = [null, 15, 30, 60]
const VOLUMES = [
  { id: 'soft', label: 'Soft', value: 0.45 },
  { id: 'medium', label: 'Medium', value: 0.7 },
  { id: 'full', label: 'Full', value: 1 },
]

type Scape = { id: string; title: string; url: string; art?: number }

/* ---------- Now playing: breathing art circle + timer ring ---------- */
const STAGE = 260
const RING_R = 124
const RING_C = 2 * Math.PI * RING_R

function NowPlaying({
  scape,
  loading,
  playing,
  timerMin,
  timerLeft,
  volume,
  onToggle,
  onTimer,
  onVolume,
}: {
  scape: Scape
  loading: boolean
  playing: boolean
  timerMin: number | null
  timerLeft: number | null
  volume: number
  onToggle: () => void
  onTimer: (m: number | null) => void
  onVolume: (v: number) => void
}) {
  const m = metaFor(scape.id)
  const breath = useRef(new Animated.Value(0)).current
  const enter = useRef(new Animated.Value(prefersReducedMotion() ? 1 : 0)).current
  useEffect(() => {
    if (prefersReducedMotion()) return
    enter.setValue(0)
    Animated.timing(enter, {
      toValue: 1,
      duration: 520,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: native,
    }).start()
  }, [scape.id, enter])
  useEffect(() => {
    if (prefersReducedMotion() || !playing) {
      breath.stopAnimation()
      return
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 5200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
        }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [playing, breath])
  const artScale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] })
  const haloScale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] })
  const haloOp = breath.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] })
  const frac = timerMin && timerLeft != null ? timerLeft / (timerMin * 60) : 1
  const timeLabel =
    timerLeft != null
      ? `${Math.floor(timerLeft / 60)}:${String(timerLeft % 60).padStart(2, '0')} left`
      : playing
      ? 'Plays until you stop it'
      : 'Paused'

  return (
    <Animated.View
      style={[
        st.player,
        {
          opacity: enter,
          transform: [
            { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
          ],
        },
      ]}
      testID="sounds-now-playing"
    >
      {scape.art ? (
        <Image
          source={scape.art}
          style={[st.fill, st.blurBg]}
          resizeMode="cover"
          blurRadius={native ? 30 : 0}
        />
      ) : null}
      <LinearGradient
        colors={['rgba(11,20,17,0.10)', 'rgba(11,20,17,0.55)', 'rgba(11,20,17,0.92)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={st.stage}>
        <Animated.View
          style={[
            st.halo,
            { backgroundColor: m.glow, opacity: haloOp, transform: [{ scale: haloScale }] },
          ]}
        />
        <Svg width={STAGE} height={STAGE} style={StyleSheet.absoluteFill as object}>
          <Circle
            cx={STAGE / 2}
            cy={STAGE / 2}
            r={RING_R}
            stroke="rgba(238,243,238,0.12)"
            strokeWidth={2}
            fill="none"
          />
          <Circle
            cx={STAGE / 2}
            cy={STAGE / 2}
            r={RING_R}
            stroke={m.glow}
            strokeWidth={3}
            fill="none"
            strokeDasharray={`${RING_C} ${RING_C}`}
            strokeDashoffset={RING_C * (1 - frac)}
            strokeLinecap="round"
            transform={`rotate(-90 ${STAGE / 2} ${STAGE / 2})`}
          />
        </Svg>
        <Animated.View style={[st.disc, { transform: [{ scale: artScale }] }]}>
          {scape.art ? <Image source={scape.art} style={st.discImg} /> : null}
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(5,10,8,0.35)']}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>

      <Text variant="caption" style={[st.eyebrow, { color: m.glow }]}>
        {playing ? 'NOW PLAYING' : 'READY'}
      </Text>
      <Text style={st.playerTitle}>{scape.title}</Text>
      <Text variant="caption" tone="secondary" style={st.playerSub}>
        {timeLabel}
      </Text>

      <PressScale
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={playing ? `Pause ${scape.title}` : `Play ${scape.title}`}
        style={st.bigBtn}
        testID="sounds-toggle"
      >
        {loading ? (
          <ActivityIndicator color={C.onAccent} />
        ) : (
          <Icon
            name={playing ? 'pause' : 'play'}
            size={28}
            color={C.onAccent}
            style={!playing ? { marginLeft: 3 } : undefined}
          />
        )}
      </PressScale>

      <View style={st.ctlBlock}>
        <View style={st.ctlHead}>
          <Icon name="timer-outline" size={14} color={C.textSecondary} />
          <Text variant="caption" tone="secondary">
            Sleep timer
          </Text>
        </View>
        <View style={st.seg}>
          {TIMERS.map((t) => {
            const on = timerMin === t
            return (
              <PressScale
                key={String(t)}
                onPress={() => onTimer(t)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                containerStyle={{ flex: 1 }}
                style={[st.segItem, on && st.segOn]}
                testID={`sound-timer-${t ?? 'off'}`}
              >
                <Text variant="caption" style={[st.segText, on && st.segTextOn]}>
                  {t == null ? 'Off' : `${t}m`}
                </Text>
              </PressScale>
            )
          })}
        </View>
        <View style={[st.ctlHead, { marginTop: 14 }]}>
          <Icon name="volume-high-outline" size={14} color={C.textSecondary} />
          <Text variant="caption" tone="secondary">
            Volume
          </Text>
        </View>
        <View style={st.seg}>
          {VOLUMES.map((v) => {
            const on = Math.abs(volume - v.value) < 0.01
            return (
              <PressScale
                key={v.id}
                onPress={() => onVolume(v.value)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                containerStyle={{ flex: 1 }}
                style={[st.segItem, on && st.segOn]}
              >
                <Text variant="caption" style={[st.segText, on && st.segTextOn]}>
                  {v.label}
                </Text>
              </PressScale>
            )
          })}
        </View>
      </View>
    </Animated.View>
  )
}

/* ---------- Cover card ---------- */
function Bars({ color }: { color: string }) {
  const vals = useRef([0, 1, 2].map(() => new Animated.Value(0.4))).current
  useEffect(() => {
    if (prefersReducedMotion()) return
    const loops = vals.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: 420 + i * 130, useNativeDriver: native }),
          Animated.timing(v, { toValue: 0.3, duration: 480 + i * 110, useNativeDriver: native }),
        ])
      )
    )
    loops.forEach((l) => l.start())
    return () => loops.forEach((l) => l.stop())
  }, [vals])
  return (
    <View style={st.bars}>
      {vals.map((v, i) => (
        <Animated.View
          key={i}
          style={[st.bar, { backgroundColor: color, transform: [{ scaleY: v }] }]}
        />
      ))}
    </View>
  )
}

function Cover({
  scape,
  active,
  loading,
  onPress,
  wide,
}: {
  scape: Scape
  active: boolean
  loading: boolean
  onPress: () => void
  wide?: boolean
}) {
  const m = metaFor(scape.id)
  return (
    <PressScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={active ? `Pause ${scape.title}` : `Play ${scape.title}`}
      containerStyle={wide ? st.wideWrap : st.tileWrap}
      style={[
        st.tile,
        wide && st.wide,
        active && { borderColor: m.glow, shadowColor: m.glow, shadowOpacity: 0.45 },
      ]}
      testID={`sound-${scape.id}`}
    >
      {scape.art ? <Image source={scape.art} style={st.fill} resizeMode="cover" /> : null}
      <LinearGradient
        colors={['rgba(5,10,8,0)', 'rgba(5,10,8,0.15)', 'rgba(5,10,8,0.88)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={st.tileTop}>
        <View style={[st.glass, active && { backgroundColor: m.glow }]}>
          {loading ? (
            <ActivityIndicator size="small" color={C.textPrimary} />
          ) : active ? (
            <Bars color={C.onAccent} />
          ) : (
            <Icon name="play" size={14} color={C.textPrimary} style={{ marginLeft: 2 }} />
          )}
        </View>
      </View>
      <View style={st.tileCopy}>
        {wide ? (
          <Text variant="caption" style={[st.featEyebrow, { color: m.glow }]}>
            FEATURED
          </Text>
        ) : null}
        <Text style={[st.tileTitle, wide && st.wideTitle]} numberOfLines={1}>
          {scape.title}
        </Text>
        <Text variant="caption" style={st.tileLine} numberOfLines={1}>
          {m.line}
        </Text>
      </View>
    </PressScale>
  )
}

/* ---------- Screen ---------- */
export default function SoundTherapyScreen({ navigation }: Props) {
  void navigation
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const { catalog } = useListenEssentials()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [volume, setVolume] = useState(0.7)
  const [timerMin, setTimerMin] = useState<number | null>(null)
  const [timerLeft, setTimerLeft] = useState<number | null>(null)
  const soundRef = useRef<Audio.Sound | null>(null)
  const scrollRef = useRef<ScrollView | null>(null)

  const scapes = useMemo<Scape[]>(
    () =>
      catalog.ambient.map((a) => ({ id: a.id, title: a.title, url: a.audioUrl, art: ART[a.id] })),
    [catalog.ambient]
  )
  const focus = scapes.filter((s) => metaFor(s.id).group === 'focus')
  const sleep = scapes.filter((s) => metaFor(s.id).group === 'sleep')
  const selected = scapes.find((s) => s.id === selectedId) ?? null
  const featured = sleep.find((s) => s.id === 'waves') ?? scapes[0]

  const stop = useCallback(async () => {
    const s = soundRef.current
    soundRef.current = null
    setPlayingId(null)
    setLoadingId(null)
    if (s) {
      // short fade so a stop never clicks
      for (const v of [0.5, 0.25, 0.1]) {
        await s.setVolumeAsync(v).catch(() => undefined)
        await new Promise((r) => setTimeout(r, 60))
      }
      await s.stopAsync().catch(() => undefined)
      await s.unloadAsync().catch(() => undefined)
    }
  }, [])

  useFocusEffect(useCallback(() => () => void stop(), [stop]))
  useEffect(() => {
    void Audio.setAudioModeAsync({ playsInSilentModeIOS: true, staysActiveInBackground: false })
    return () => void stop()
  }, [stop])

  const play = useCallback(
    async (sc: Scape) => {
      if (playingId === sc.id) {
        await stop()
        return
      }
      await stop()
      setSelectedId(sc.id)
      setErr(null)
      setLoadingId(sc.id)
      scrollRef.current?.scrollTo({ y: 0, animated: !prefersReducedMotion() })
      try {
        const { sound } = await Audio.Sound.createAsync(await soundSource(sc.url), {
          isLooping: true,
          volume,
          shouldPlay: true,
        })
        soundRef.current = sound
        setPlayingId(sc.id)
        void saveBreatheSettings({
          selectedSoundscapeId: sc.id,
          selectedSoundscapeUrl: sc.url,
          selectedSoundscapeTitle: sc.title,
        })
      } catch {
        setErr('Could not play this sound. Check your connection and try again.')
      } finally {
        setLoadingId(null)
      }
    },
    [playingId, stop, volume]
  )

  useEffect(() => {
    if (!playingId || timerMin == null) {
      setTimerLeft(null)
      return
    }
    setTimerLeft(timerMin * 60)
    const h = setInterval(() => {
      setTimerLeft((l) => {
        if (l == null) return l
        if (l <= 1) {
          clearInterval(h)
          void stop()
          return null
        }
        return l - 1
      })
    }, 1000)
    return () => clearInterval(h)
  }, [playingId, timerMin, stop])

  const changeVolume = useCallback(async (v: number) => {
    setVolume(v)
    await soundRef.current?.setVolumeAsync(v).catch(() => undefined)
  }, [])

  const heroArt = selected?.art ?? featured?.art

  return (
    <View style={st.root}>
      {heroArt ? (
        <View style={st.backdrop} pointerEvents="none">
          <Image
            source={heroArt}
            style={[st.fill, st.blurBg]}
            resizeMode="cover"
            blurRadius={native ? 40 : 0}
          />
          <LinearGradient
            colors={['rgba(11,20,17,0.30)', 'rgba(11,20,17,0.80)', C.bg, C.bg]}
            locations={[0, 0.5, 0.88, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      ) : null}
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          ref={scrollRef}
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[
            st.scroll,
            webMaxWidth(GRID_MAX_WIDTH),
            { paddingBottom: scrollBottom },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Text variant="caption" style={st.kicker}>
            SOUNDS
          </Text>
          <Text style={st.h1}>Find your quiet.</Text>
          <Text variant="body" tone="secondary" style={st.sub}>
            Soundscapes for deep work and sleep. No voice, just sound.
          </Text>

          {selected ? (
            <NowPlaying
              scape={selected}
              loading={loadingId === selected.id}
              playing={playingId === selected.id}
              timerMin={timerMin}
              timerLeft={timerLeft}
              volume={volume}
              onToggle={() => void play(selected)}
              onTimer={setTimerMin}
              onVolume={(v) => void changeVolume(v)}
            />
          ) : featured ? (
            <View style={{ marginTop: 22 }}>
              <Cover
                scape={featured}
                active={false}
                loading={loadingId === featured.id}
                onPress={() => void play(featured)}
                wide
              />
            </View>
          ) : null}

          {err ? (
            <Text variant="caption" style={st.err} accessibilityRole="alert">
              {err}
            </Text>
          ) : null}

          <View style={st.sectionHead}>
            <Text style={st.h2}>For deep work</Text>
            <Text variant="caption" tone="secondary">
              Mask the noise, keep the thread
            </Text>
          </View>
          <View style={st.grid}>
            {focus.map((sc) => (
              <Cover
                key={sc.id}
                scape={sc}
                active={playingId === sc.id}
                loading={loadingId === sc.id}
                onPress={() => void play(sc)}
              />
            ))}
          </View>

          <View style={st.sectionHead}>
            <Text style={st.h2}>For winding down</Text>
            <Text variant="caption" tone="secondary">
              Set a timer and let it fade
            </Text>
          </View>
          <View style={st.grid}>
            {sleep.map((sc) => (
              <Cover
                key={sc.id}
                scape={sc}
                active={playingId === sc.id}
                loading={loadingId === sc.id}
                onPress={() => void play(sc)}
              />
            ))}
          </View>
          <HealthNote style={{ marginHorizontal: 20, marginBottom: 24 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 620, overflow: 'hidden' },
  blurBg: {
    opacity: 1,
    ...(Platform.OS === 'web'
      ? ({ filter: 'blur(28px)', transform: [{ scale: 1.2 }] } as object)
      : {}),
  },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  scroll: { paddingHorizontal: 20, paddingTop: 18 },
  kicker: { color: C.accent, letterSpacing: 2, fontFamily: Theme.fonts.textSemiBold },
  h1: {
    fontFamily: Theme.fonts.display,
    fontSize: 36,
    lineHeight: 42,
    color: C.textPrimary,
    marginTop: 6,
  },
  sub: { marginTop: 8, maxWidth: 340 },
  h2: { fontFamily: Theme.fonts.displayMedium, fontSize: 22, lineHeight: 28, color: C.textPrimary },
  sectionHead: { marginTop: 30, marginBottom: 14, gap: 2 },
  err: { color: C.danger, marginTop: 12 },

  player: {
    marginTop: 22,
    borderRadius: 30,
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: 26,
    paddingBottom: 22,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(238,243,238,0.10)',
    backgroundColor: C.surface,
  },
  stage: { width: STAGE, height: STAGE, alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    ...(Platform.OS === 'web' ? ({ filter: 'blur(36px)' } as object) : {}),
  },
  disc: {
    width: 216,
    height: 216,
    borderRadius: 108,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(238,243,238,0.18)',
  },
  discImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  eyebrow: { marginTop: 18, letterSpacing: 2, fontFamily: Theme.fonts.textSemiBold },
  playerTitle: {
    fontFamily: Theme.fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: C.textPrimary,
    marginTop: 4,
  },
  playerSub: { marginTop: 2 },
  bigBtn: {
    marginTop: 16,
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.accent,
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
  },
  ctlBlock: { alignSelf: 'stretch', marginTop: 20 },
  ctlHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8, paddingLeft: 2 },
  seg: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(238,243,238,0.06)',
    gap: 4,
  },
  segItem: { minHeight: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: 'rgba(143,209,168,0.22)' },
  segText: { color: C.textSecondary, fontFamily: Theme.fonts.textMedium },
  segTextOn: { color: C.textPrimary, fontFamily: Theme.fonts.textSemiBold },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  tileWrap: { width: '48.2%' },
  wideWrap: { width: '100%' },
  tile: {
    aspectRatio: 0.78,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(238,243,238,0.08)',
    backgroundColor: C.surface,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  wide: { aspectRatio: 1.35 },
  tileTop: { position: 'absolute', top: 12, right: 12 },
  glass: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(11,20,17,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(238,243,238,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(10px)' } as object) : {}),
  },
  tileCopy: { position: 'absolute', left: 14, right: 14, bottom: 14 },
  tileTitle: {
    fontFamily: Theme.fonts.displayMedium,
    fontSize: 19,
    lineHeight: 24,
    color: C.textPrimary,
  },
  wideTitle: { fontSize: 28, lineHeight: 34 },
  featEyebrow: { letterSpacing: 2, fontFamily: Theme.fonts.textSemiBold, marginBottom: 4 },
  tileLine: { color: 'rgba(238,243,238,0.72)', marginTop: 2 },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 16 },
  bar: { width: 3, height: 16, borderRadius: 2 },
})
