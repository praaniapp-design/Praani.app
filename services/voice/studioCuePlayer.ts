/**
 * Voice cue player for the visible Yoga classes. Voice only: no music bed, no chime (the session keeps its own bell).
 *
 * Web (the PWA): ONE HTMLAudioElement for every cue. It is unlocked by prime() inside the "Start session" tap, so
 * iOS Safari and Android Chrome let later cues play without a fresh tap. Clips are fetched once up front, which
 * also warms the service worker's same-origin mp3 cache (CacheFirst, see workbox-config.js) for offline repeats.
 * Native: one expo-av Sound per clip, preloaded.
 * Every method is best effort and never throws.
 */
import { Platform } from 'react-native'
import { Audio } from 'expo-av'
import { Asset } from 'expo-asset'
import { STUDIO_YOGA_AUDIO, STUDIO_YOGA_SILENCE } from '../../data/yoga/voice/studioYogaAudio'
import type { CuePlayer } from '../../engine/studioVoiceScheduler'

export interface StudioCuePlayer extends CuePlayer {
  /** Call synchronously inside the user's Start tap (unlocks web audio on iOS). */
  prime(): void
  dispose(): void
}

function uriFor(mod: number | undefined): string | null {
  if (mod == null) {
    return null
  }
  try {
    return Asset.fromModule(mod).uri ?? null
  } catch {
    return null
  }
}

class WebStudioCuePlayer implements StudioCuePlayer {
  private el: InstanceType<typeof window.Audio> | null = null
  private uris = new Map<string, string>()
  private pausedMid = false
  private disposed = false

  constructor(clipIds: string[]) {
    if (typeof window === 'undefined' || typeof window.Audio !== 'function') {
      return
    }
    for (const id of clipIds) {
      const u = uriFor(STUDIO_YOGA_AUDIO[id])
      if (u) {
        this.uris.set(id, u)
      }
    }
    try {
      this.el = new window.Audio()
      this.el.preload = 'auto'
      this.el.setAttribute('data-praani', 'yoga-voice')
    } catch {
      this.el = null
    }
    // Warm the HTTP + service-worker cache so each cue starts without a network wait.
    if (typeof fetch === 'function') {
      this.uris.forEach((u) => {
        fetch(u).catch(() => {})
      })
    }
  }

  prime() {
    const el = this.el
    const silence = uriFor(STUDIO_YOGA_SILENCE)
    if (!el || !silence) {
      return
    }
    try {
      el.src = silence
      const p = el.play()
      if (p && typeof p.catch === 'function') {
        p.catch(() => {})
      }
    } catch {}
  }

  play(clip: string) {
    const el = this.el
    const u = this.uris.get(clip)
    if (!el || !u || this.disposed) {
      return
    }
    this.pausedMid = false
    try {
      el.pause()
      el.src = u
      el.currentTime = 0
      const p = el.play()
      if (p && typeof p.catch === 'function') {
        p.catch(() => {})
      }
    } catch {}
  }

  pause() {
    const el = this.el
    if (!el) {
      return
    }
    try {
      if (!el.paused && !el.ended) {
        el.pause()
        this.pausedMid = true
      }
    } catch {}
  }

  resume() {
    const el = this.el
    if (!el || !this.pausedMid || this.disposed) {
      return
    }
    this.pausedMid = false
    try {
      const p = el.play()
      if (p && typeof p.catch === 'function') {
        p.catch(() => {})
      }
    } catch {}
  }

  stop() {
    this.pausedMid = false
    try {
      this.el?.pause()
    } catch {}
  }

  dispose() {
    this.disposed = true
    this.stop()
    try {
      if (this.el) {
        this.el.removeAttribute('src')
        this.el.load()
      }
    } catch {}
    this.el = null
  }
}

class NativeStudioCuePlayer implements StudioCuePlayer {
  private cache = new Map<string, Audio.Sound>()
  private current: Audio.Sound | null = null
  private pausedMid = false
  private disposed = false

  constructor(clipIds: string[]) {
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true, staysActiveInBackground: false }).catch(
      () => {}
    )
    for (const id of clipIds) {
      const mod = STUDIO_YOGA_AUDIO[id]
      if (mod == null) {
        continue
      }
      Audio.Sound.createAsync(mod, { shouldPlay: false })
        .then(({ sound }) => {
          if (this.disposed) {
            sound.unloadAsync().catch(() => {})
          } else {
            this.cache.set(id, sound)
          }
        })
        .catch(() => {})
    }
  }

  prime() {}

  play(clip: string) {
    const s = this.cache.get(clip)
    this.stop()
    if (!s || this.disposed) {
      return
    }
    this.current = s
    s.playFromPositionAsync(0).catch(() => {})
  }

  pause() {
    const s = this.current
    if (!s) {
      return
    }
    s.getStatusAsync()
      .then((st) => {
        if (st.isLoaded && st.isPlaying) {
          this.pausedMid = true
          return s.pauseAsync()
        }
        return undefined
      })
      .catch(() => {})
  }

  resume() {
    if (!this.pausedMid || !this.current || this.disposed) {
      return
    }
    this.pausedMid = false
    this.current.playAsync().catch(() => {})
  }

  stop() {
    this.pausedMid = false
    const s = this.current
    this.current = null
    s?.stopAsync().catch(() => {})
  }

  dispose() {
    this.disposed = true
    this.stop()
    this.cache.forEach((s) => {
      s.unloadAsync().catch(() => {})
    })
    this.cache.clear()
  }
}

export function createStudioCuePlayer(clipIds: string[]): StudioCuePlayer {
  return Platform.OS === 'web'
    ? new WebStudioCuePlayer(clipIds)
    : new NativeStudioCuePlayer(clipIds)
}
