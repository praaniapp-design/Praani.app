/** expo-av wrapper for guided resets — web-safe, graceful load failure, pause/resume, music bed underneath. */
import { Audio, type AVPlaybackStatus } from 'expo-av'
import { Asset } from 'expo-asset'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Platform } from 'react-native'
import { RESET_AUDIO } from '../../content/resetAudio'
import { createBedSync, type BedSync, type Track } from '../../audio/bedSync'
import { bedGain, bedSources, loadBedSettings, type BedSettings } from '../../state/bedSettings'
import { soundSource } from '../../../services/sounds/soundLoops'

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused' | 'error' | 'ended'

/* eslint-disable @typescript-eslint/no-var-requires */
const BED_LOOP = require('../../../assets/audio/bed/bed-loop.mp3')
const BED_FADE = require('../../../assets/audio/bed/bed-fade.mp3')
/* eslint-enable @typescript-eslint/no-var-requires */

async function sourceForModule(mod: number) {
  if (Platform.OS !== 'web') {
    return mod
  }
  const a = Asset.fromModule(mod)
  if (!a.downloaded) {
    await a.downloadAsync().catch(() => undefined)
  }
  const uri = a.localUri || a.uri
  warmWebAudioCache(uri)
  return { uri }
}

async function sourceFor(id: string) {
  const mod = RESET_AUDIO[id]
  if (mod === undefined) {
    throw new Error('no audio')
  }
  return sourceForModule(mod)
}

/** PWA: cache audio the first time it plays (full GET), so it works offline next time. Matches workbox-config.js. */
/* global CacheStorage */
const RESET_AUDIO_CACHE = 'praani-reset-audio-v1'
function warmWebAudioCache(uri: string) {
  // eslint-disable-next-line no-undef
  const g = globalThis as { caches?: CacheStorage }
  if (!g.caches || !/^https?:|^\//.test(uri)) {
    return
  }
  void g.caches
    .open(RESET_AUDIO_CACHE)
    .then(async (c) => {
      if (!(await c.match(uri))) {
        await c.add(uri)
      }
    })
    .catch(() => undefined)
}

/** The chosen Sounds loop (scaled down), else Cosmic Waves loop, else its pre-faded one-shot. Null = voice alone. */
async function loadBed(
  settings: BedSettings
): Promise<{ sound: Audio.Sound; scale: number } | null> {
  for (const src of bedSources(settings)) {
    try {
      const source =
        src.kind === 'custom'
          ? await soundSource(src.url)
          : await sourceForModule(src.kind === 'cosmic-loop' ? BED_LOOP : BED_FADE)
      const { sound } = await Audio.Sound.createAsync(source, {
        shouldPlay: false,
        isLooping: src.isLooping,
        volume: 0,
      })
      return { sound, scale: src.scale }
    } catch {
      /* try next */
    }
  }
  return null
}

const asTrack = (s: Audio.Sound): Track => ({
  play: () => {
    s.playAsync().catch(() => undefined)
  },
  pause: () => {
    s.pauseAsync().catch(() => undefined)
  },
  stop: () => {
    s.stopAsync().catch(() => undefined)
  },
  setVolume: (v) => {
    s.setVolumeAsync(v).catch(() => undefined)
  },
})

export function useResetPlayer(onEnd: () => void, opts: { bed?: boolean } = {}) {
  // Voice only by default: an ambient bed under the voice masked it. Opt in with { bed: true } (nobody does).
  const withBed = opts.bed === true
  const sound = useRef<Audio.Sound | null>(null)
  const bedRef = useRef<Audio.Sound | null>(null)
  const sync = useRef<BedSync | null>(null)
  const ended = useRef(false)
  const gen = useRef(0)
  const [state, setState] = useState<PlayerState>('idle')
  const [pos, setPos] = useState(0)
  const [dur, setDur] = useState(0)
  const endRef = useRef(onEnd)
  endRef.current = onEnd

  /** force=false lets a bed that is already fading out finish its 1.5 s tail; force=true (leaving the screen) cuts both. */
  const unload = useCallback(async (force = false) => {
    gen.current++
    const s = sound.current,
      b = bedRef.current,
      y = sync.current
    sound.current = null
    bedRef.current = null
    sync.current = null
    if (y && b && !force && y.phase === 'tail') {
      setTimeout(() => {
        void b.unloadAsync().catch(() => undefined)
      }, 1700)
    } else {
      y?.stop()
      if (b) {
        await b.unloadAsync().catch(() => undefined)
      }
    }
    if (s) {
      await s.unloadAsync().catch(() => undefined)
    }
  }, [])

  const load = useCallback(
    async (id: string, fallbackDur: number) => {
      await unload(true)
      const my = ++gen.current
      ended.current = false
      setState('loading')
      setPos(0)
      setDur(fallbackDur * 1000)
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
        }).catch(() => undefined)
        const settings = await loadBedSettings()
        const userGain = withBed ? bedGain(settings) : 0
        const [src, bedPick] = await Promise.all([
          sourceFor(id),
          userGain > 0 ? loadBed(settings) : Promise.resolve(null),
        ])
        const bed = bedPick?.sound ?? null
        const gain = userGain * (bedPick?.scale ?? 1)
        const { sound: s } = await Audio.Sound.createAsync(
          src,
          { shouldPlay: false, progressUpdateIntervalMillis: 250 },
          (st: AVPlaybackStatus) => {
            if (!st.isLoaded) {
              if ('error' in st && st.error) {
                setState('error')
              }
              return
            }
            if (ended.current) {
              return
            }
            setPos(st.positionMillis)
            if (st.durationMillis) {
              setDur(st.durationMillis)
            }
            if (st.didJustFinish) {
              ended.current = true
              sync.current?.voiceEnded()
              setState('ended')
              endRef.current()
            } else if (sync.current?.phase === 'playing') {
              setState(st.isPlaying ? 'playing' : 'paused')
            }
          }
        )
        if (my !== gen.current) {
          void s.unloadAsync()
          void bed?.unloadAsync()
          return
        }
        sound.current = s
        bedRef.current = bed
        sync.current = createBedSync({
          voice: asTrack(s),
          bed: bed ? asTrack(bed) : null,
          level: gain,
        })
        sync.current.start()
        setState('playing')
      } catch {
        setState('error')
      }
    },
    [unload, withBed]
  )

  const pause = useCallback(() => {
    sync.current?.pause()
    if (sync.current) {
      setState('paused')
    }
  }, [])
  const resume = useCallback(() => {
    sync.current?.resume()
    if (sync.current) {
      setState('playing')
    }
  }, [])

  /** Jump back (default 10 s) in the voice track; the music bed keeps flowing. */
  const back = useCallback(async (ms = 10000) => {
    const s = sound.current
    if (!s) return
    const st = await s.getStatusAsync().catch(() => null)
    const at = st && st.isLoaded ? st.positionMillis : 0
    await s.setPositionAsync(Math.max(0, at - ms)).catch(() => undefined)
    setPos(Math.max(0, at - ms))
  }, [])

  // Leaving the screen (unmount): stop voice and bed together.
  useEffect(
    () => () => {
      void unload(true)
    },
    [unload]
  )

  return { state, pos, dur, load, pause, resume, back, unload }
}
