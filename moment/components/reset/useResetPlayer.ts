/** expo-av wrapper for guided resets — web-safe, graceful load failure, pause/resume. */
import { Audio, type AVPlaybackStatus } from 'expo-av'
import { Asset } from 'expo-asset'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, Platform } from 'react-native'
import { RESET_AUDIO } from '../../content/resetAudio'

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused' | 'error' | 'ended'

async function sourceFor(id: string) {
  const mod = RESET_AUDIO[id]
  if (mod === undefined) throw new Error('no audio')
  if (Platform.OS !== 'web') return mod
  const a = Asset.fromModule(mod)
  if (!a.downloaded) await a.downloadAsync().catch(() => undefined)
  const uri = a.localUri || a.uri
  warmWebAudioCache(uri)
  return { uri }
}

/** PWA: cache a reset the first time it plays (full GET), so it works offline next time. Matches workbox-config.js. */
const RESET_AUDIO_CACHE = 'praani-reset-audio-v1'
function warmWebAudioCache(uri: string) {
  const g = globalThis as { caches?: CacheStorage }
  if (!g.caches || !/^https?:|^\//.test(uri)) return
  void g.caches
    .open(RESET_AUDIO_CACHE)
    .then(async (c) => { if (!(await c.match(uri))) await c.add(uri) })
    .catch(() => undefined)
}

export function useResetPlayer(onEnd: () => void) {
  const sound = useRef<Audio.Sound | null>(null)
  const [state, setState] = useState<PlayerState>('idle')
  const [pos, setPos] = useState(0)
  const [dur, setDur] = useState(0)
  const endRef = useRef(onEnd)
  endRef.current = onEnd

  const unload = useCallback(async () => {
    const s = sound.current
    sound.current = null
    if (s) await s.unloadAsync().catch(() => undefined)
  }, [])

  const load = useCallback(async (id: string, fallbackDur: number) => {
    await unload()
    setState('loading'); setPos(0); setDur(fallbackDur * 1000)
    try {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, staysActiveInBackground: true }).catch(() => undefined)
      const src = await sourceFor(id)
      const { sound: s } = await Audio.Sound.createAsync(src, { shouldPlay: true, progressUpdateIntervalMillis: 250 },
        (st: AVPlaybackStatus) => {
          if (!st.isLoaded) { if ('error' in st && st.error) setState('error'); return }
          setPos(st.positionMillis)
          if (st.durationMillis) setDur(st.durationMillis)
          if (st.didJustFinish) { setState('ended'); endRef.current() }
          else setState(st.isPlaying ? 'playing' : 'paused')
        })
      sound.current = s
    } catch {
      setState('error')
    }
  }, [unload])

  const pause = useCallback(() => { sound.current?.pauseAsync().catch(() => undefined) }, [])
  const resume = useCallback(() => { sound.current?.playAsync().catch(() => setState('error')) }, [])

  // Background tab on web: keep playing (audio element continues). On native, OS handles via staysActiveInBackground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', () => undefined)
    return () => { sub.remove(); void unload() }
  }, [unload])

  return { state, pos, dur, load, pause, resume, unload }
}
