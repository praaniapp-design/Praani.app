/**
 * audioGuard — one global rule for every sound in the app: audio belongs to the screen that started it.
 *
 * Every expo-av sound is registered here (installAudioGuard patches Audio.Sound.createAsync once, so no
 * player can forget). When the focused route changes (back button, browser back, hardware back, tab switch,
 * opening another screen) every registered sound fades out over FADE_MS and is unloaded. A load that was
 * still in flight when the person left is cut as soon as it resolves, so nothing can start playing on a
 * screen that is already gone. The only exception is a sound marked persistent with markPersistent();
 * none are today.
 */
import { Audio } from 'expo-av'

export const FADE_MS = 250
const STEPS = 5

type Ctl = {
  stopAsync(): Promise<unknown>
  unloadAsync(): Promise<unknown>
  setVolumeAsync?(v: number): Promise<unknown>
  getStatusAsync?(): Promise<{ isLoaded: boolean; volume?: number }>
}

const live = new Map<Ctl, string>() // sound -> route key it was created on
const persistent = new WeakSet<Ctl>()
let routeKey = 'initial'
let installed = false

export function currentRouteKey() {
  return routeKey
}

export function registerSound(s: Ctl, createdOn: string = routeKey) {
  if (createdOn !== routeKey && !persistent.has(s)) {
    // The screen that asked for this sound is gone already.
    void silence(s)
    return
  }
  live.set(s, createdOn)
}

export function markPersistent(s: Ctl) {
  persistent.add(s)
}

export function liveSoundCount() {
  return live.size
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function silence(s: Ctl, fadeMs = FADE_MS) {
  live.delete(s)
  try {
    if (fadeMs > 0 && s.setVolumeAsync && s.getStatusAsync) {
      const st = await s.getStatusAsync().catch(() => null)
      const v0 = st && st.isLoaded && typeof st.volume === 'number' ? st.volume : 1
      for (let i = STEPS - 1; i >= 0; i--) {
        await s.setVolumeAsync((v0 * i) / STEPS).catch(() => undefined)
        await wait(fadeMs / STEPS)
      }
    }
  } catch {
    /* best effort */
  }
  await s.stopAsync().catch(() => undefined)
  await s.unloadAsync().catch(() => undefined)
}

/** Stop (fade + unload) every non-persistent sound. */
export async function stopAllAudio(fadeMs = FADE_MS) {
  const all = [...live.keys()].filter((s) => !persistent.has(s))
  await Promise.all(all.map((s) => silence(s, fadeMs)))
}

/** Call on every navigation state change with the focused route key. */
export function onRouteChange(key: string | undefined) {
  const next = key ?? 'unknown'
  if (next === routeKey) return
  routeKey = next
  void stopAllAudio()
}

/** Patch Audio.Sound.createAsync so every sound is registered. Idempotent. */
export function installAudioGuard() {
  if (installed) return
  installed = true
  const S = Audio.Sound as unknown as { createAsync: (...a: unknown[]) => Promise<{ sound: Ctl }> }
  const orig = S.createAsync.bind(Audio.Sound)
  S.createAsync = async (...args: unknown[]) => {
    const at = routeKey
    const res = await orig(...args)
    if (res?.sound) {
      const s = res.sound
      const unload = s.unloadAsync.bind(s)
      s.unloadAsync = () => {
        live.delete(s)
        return unload()
      }
      registerSound(s, at)
    }
    return res
  }
}

/** Test helper. */
export function __resetAudioGuard() {
  live.clear()
  routeKey = 'initial'
}
