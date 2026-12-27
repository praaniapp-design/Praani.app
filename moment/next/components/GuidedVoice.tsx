/**
 * GuidedVoice — one calm player for every new feature. Plays a reset (RESET_AUDIO) or a next-phase voice
 * clip (NEXT_VOICE). When a clip is not rendered yet, or audio cannot load (offline, blocked autoplay),
 * it paces the script on screen instead, so the person is never left with a spinner.
 */
import { Audio } from 'expo-av'
import { Asset } from 'expo-asset'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { PressScale, Text, prefersReducedMotion } from '../../../components/ds'
import { usePalette } from '../../../components/ds/tone'
import Theme from '../../../constants/night/theme'
import { RESET_AUDIO } from '../../content/resetAudio'
import { RESET_BY_ID } from '../../content/resets'
import { NEXT_VOICE, NEXT_VOICE_SEC } from '../content/nextVoiceAudio'
import { SCRIPTS } from '../content/scripts'
import { logActivity } from '../../logic/activityStreak'

export type VoiceSource = { kind: 'reset'; id: string } | { kind: 'script'; id: string }

async function uriFor(mod: number) {
  if (Platform.OS !== 'web') {
    return mod
  }
  const a = Asset.fromModule(mod)
  return { uri: a.localUri || a.uri }
}

export function voiceDurationSec(src: VoiceSource): number {
  if (src.kind === 'reset') {
    return RESET_BY_ID[src.id]?.duration_sec ?? 60
  }
  if (NEXT_VOICE_SEC[src.id]) {
    return NEXT_VOICE_SEC[src.id]
  }
  const s = SCRIPTS[src.id]
  return s ? s.lines.length * s.lineSec : 60
}

export function GuidedVoice({
  source,
  autoStart = true,
  onDone,
  testID,
}: {
  source: VoiceSource
  autoStart?: boolean
  onDone?: (sec: number) => void
  testID?: string
}) {
  const script = source.kind === 'script' ? SCRIPTS[source.id] : undefined
  const mod = source.kind === 'reset' ? RESET_AUDIO[source.id] : NEXT_VOICE[source.id]
  const [audioDur, setAudioDur] = useState<number | null>(null)
  const total = audioDur ?? voiceDurationSec(source)
  const [mode, setMode] = useState<'audio' | 'text'>(mod !== undefined ? 'audio' : 'text')
  const [state, setState] = useState<'ready' | 'playing' | 'paused' | 'ended'>('ready')
  const [pos, setPos] = useState(0)
  const sound = useRef<Audio.Sound | null>(null)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const ended = useRef(false)
  const breath = useRef(new Animated.Value(0)).current

  const finish = useCallback(
    (sec: number) => {
      if (ended.current) {
        return
      }
      ended.current = true
      setState('ended')
      // Finished for real: counts toward the Progress streak.
      void logActivity('voice', `${source.kind}:${source.id}`)
      onDone?.(sec)
    },
    [onDone, source.kind, source.id]
  )

  // Slow 10s breath on the orb (4 in, 6 out); still when reduced motion is on.
  useEffect(() => {
    if (prefersReducedMotion() || state !== 'playing') {
      return
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [state, breath])

  const stopTimer = () => {
    if (timer.current) {
      clearInterval(timer.current)
    }
    timer.current = null
  }

  const startText = useCallback(() => {
    stopTimer()
    setMode('text')
    setState('playing')
    timer.current = setInterval(() => {
      setPos((p) => {
        const n = p + 0.25
        if (n >= total) {
          stopTimer()
          finish(total)
          return total
        }
        return n
      })
    }, 250)
  }, [total, finish])

  const play = useCallback(async () => {
    if (mode === 'text' || mod === undefined) {
      startText()
      return
    }
    try {
      if (!sound.current) {
        const { sound: s } = await Audio.Sound.createAsync(await uriFor(mod), {
          shouldPlay: false,
          progressUpdateIntervalMillis: 250,
        })
        s.setOnPlaybackStatusUpdate((st) => {
          if (!st.isLoaded) {
            return
          }
          setPos((st.positionMillis ?? 0) / 1000)
          if (st.durationMillis) {
            setAudioDur(st.durationMillis / 1000)
          }
          if (st.didJustFinish) {
            finish((st.durationMillis ?? total * 1000) / 1000)
          }
        })
        sound.current = s
      }
      await sound.current.playAsync()
      setState('playing')
    } catch {
      // Offline without cache, or the browser blocked playback: pace the words instead.
      startText()
    }
  }, [mode, mod, startText, finish, total])

  const pause = useCallback(async () => {
    if (mode === 'text') {
      stopTimer()
    } else {
      await sound.current?.pauseAsync().catch(() => undefined)
    }
    setState('paused')
  }, [mode])

  useEffect(() => {
    if (autoStart) {
      void play()
    }
    return () => {
      stopTimer()
      void sound.current?.unloadAsync().catch(() => undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const perLine = script ? total / script.lines.length : 1
  const lineIdx = script ? Math.min(script.lines.length - 1, Math.floor(pos / perLine)) : -1
  const remaining = Math.max(0, Math.ceil(total - pos))
  const C = usePalette()
  const R = 118
  const circ = 2 * Math.PI * R
  const progress = Math.min(1, pos / total)
  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.06] })
  const title = script?.title ?? RESET_BY_ID[source.id]?.title ?? 'Reset'

  return (
    <View style={s.wrap} testID={testID}>
      <View style={s.stage}>
        <Svg width={260} height={260} style={StyleSheet.absoluteFill as object}>
          <Circle cx={130} cy={130} r={R} stroke={C.hairline} strokeWidth={2} fill="none" />
          <Circle
            cx={130}
            cy={130}
            r={R}
            stroke={C.accent}
            strokeWidth={2.5}
            fill="none"
            strokeDasharray={`${circ} ${circ}`}
            strokeDashoffset={circ * (1 - progress)}
            strokeLinecap="round"
            transform="rotate(-90 130 130)"
          />
        </Svg>
        <Animated.View style={[s.orb, { transform: [{ scale }] }]}>
          <View style={s.orbCore} />
        </Animated.View>
        <View style={s.center} pointerEvents="none">
          <Text variant="price" style={s.time} accessibilityLabel={`${remaining} seconds left`}>
            {state === 'ended'
              ? '✓'
              : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`}
          </Text>
        </View>
      </View>

      <Text variant="heading" style={s.title}>
        {title}
      </Text>
      <View style={s.lineBox} accessibilityLiveRegion="polite">
        {script && (mode === 'text' || state !== 'ready') ? (
          <Text variant="body" style={s.line} italic={mode === 'audio'}>
            {state === 'ended'
              ? 'Done. Take that calm with you.'
              : script.lines[Math.max(0, lineIdx)]}
          </Text>
        ) : (
          <Text variant="body" tone="secondary" style={s.line}>
            {state === 'ended'
              ? 'Done. Take that calm with you.'
              : mode === 'text'
              ? 'Breathe with the circle: in as it grows, out as it settles.'
              : 'Listen, and let the circle set your breath.'}
          </Text>
        )}
      </View>
      {mode === 'text' && mod === undefined && state !== 'ended' ? (
        <Text variant="caption" tone="secondary" style={s.note}>
          Read along for now. The voice for this one is on its way.
        </Text>
      ) : null}

      {state !== 'ended' ? (
        <PressScale
          onPress={() => void (state === 'playing' ? pause() : play())}
          accessibilityLabel={state === 'playing' ? 'Pause' : 'Play'}
          style={[s.ctl, { borderColor: C.border }]}
          testID="guided-voice-toggle"
        >
          <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
            {state === 'playing' ? 'Pause' : state === 'paused' ? 'Resume' : 'Play'}
          </Text>
        </PressScale>
      ) : null}
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', width: '100%' },
  stage: { width: 260, height: 260, alignItems: 'center', justifyContent: 'center' },
  orb: {
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: 'rgba(143,209,168,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.22)',
  },
  orbCore: { width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(143,209,168,0.22)' },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  time: { fontSize: 40, lineHeight: 46 },
  title: { marginTop: 18, textAlign: 'center' },
  lineBox: { minHeight: 76, marginTop: 10, paddingHorizontal: 8, justifyContent: 'center' },
  line: { textAlign: 'center', fontSize: 17, lineHeight: 26 },
  note: { marginTop: 4, textAlign: 'center' },
  ctl: {
    marginTop: 18,
    minHeight: 48,
    minWidth: 140,
    paddingHorizontal: 24,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
