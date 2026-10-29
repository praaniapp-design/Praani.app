import { Audio } from 'expo-av'
import { YOGA_VOICE_AUDIO } from '../../data/yoga/voice/yogaVoiceAudio'
import manifest from '../../assets/audio/yoga/manifest.json'

/**
 * Plays the short voice clips, the soft pose-change chime and the optional music bed (expo-av; migration to
 * expo-audio is logged in docs/YOGA-VOICE-QUEUE.md). One voice clip at a time: a new cue always cuts the old one,
 * so a skip or a pause can never leave two clips overlapping. Everything is best effort and never throws.
 */
const CHIME = require('../../assets/audio/yoga/chime-soft.mp3')
const BED = require('../../assets/audio/soft-listening-bed.mp3')
const BED_VOLUME = 0.12 // about -18 dB under the voice

type Man = Record<string, { dur: number }>
export function clipDurationSec(id: string): number {
  return (manifest as Man)[id]?.dur ?? 0
}
export function hasClip(id: string): boolean {
  return !!YOGA_VOICE_AUDIO[id]
}

export class VoicePlayer {
  private cache = new Map<string, Audio.Sound>()
  private current: Audio.Sound | null = null
  private currentId: string | null = null
  private chime: Audio.Sound | null = null
  private bed: Audio.Sound | null = null
  private disposed = false
  private endTimer: ReturnType<typeof setTimeout> | null = null
  private endResolve: (() => void) | null = null

  async init(ids: string[]) {
    try {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, staysActiveInBackground: false })
    } catch {}
    try {
      const { sound } = await Audio.Sound.createAsync(CHIME, { volume: 0.7 })
      if (this.disposed) {
        await sound.unloadAsync().catch(() => {})
      } else {
        this.chime = sound
      }
    } catch {}
    await this.preload(ids)
  }

  /** Load clips ahead of time so a cue starts on the phase boundary without a load delay. */
  async preload(ids: string[]) {
    await Promise.all(
      ids.map(async (id) => {
        if (this.cache.has(id) || !YOGA_VOICE_AUDIO[id] || this.disposed) {
          return
        }
        try {
          const { sound } = await Audio.Sound.createAsync(YOGA_VOICE_AUDIO[id], {
            shouldPlay: false,
          })
          if (this.disposed) {
            await sound.unloadAsync().catch(() => {})
          } else {
            this.cache.set(id, sound)
          }
        } catch {}
      })
    )
  }

  /** Cut the pose-change chime. Voice clips are separate. */
  async stopChime() {
    try {
      await this.chime?.stopAsync()
    } catch {}
  }

  /** Cut voice and chime. Used when leaving the screen or pausing. */
  async silence() {
    await this.stopVoice()
    await this.stopChime()
    await this.pauseBed()
  }

  /** Cut whatever voice clip is playing. */
  async stopVoice() {
    if (this.endTimer) {
      clearTimeout(this.endTimer)
      this.endTimer = null
    }
    // A cut clip counts as finished, so anything awaiting play() carries on instead of hanging.
    const r = this.endResolve
    this.endResolve = null
    r?.()
    const s = this.current
    this.current = null
    this.currentId = null
    if (s) {
      try {
        await s.stopAsync()
      } catch {}
    }
  }

  /** Play a clip from its start, cutting any clip already playing. Resolves when it has finished. */
  async play(id: string): Promise<void> {
    if (this.disposed || !YOGA_VOICE_AUDIO[id]) {
      return
    }
    await this.stopVoice()
    let s = this.cache.get(id)
    if (!s) {
      await this.preload([id])
      s = this.cache.get(id)
    }
    if (!s || this.disposed) {
      return
    }
    this.current = s
    this.currentId = id
    try {
      await s.playFromPositionAsync(0)
    } catch {
      return
    }
    await new Promise<void>((resolve) => {
      this.endResolve = resolve
      this.endTimer = setTimeout(() => {
        this.endResolve = null
        resolve()
      }, clipDurationSec(id) * 1000 + 150)
    })
  }

  /** Fire and forget version. */
  cue(id: string) {
    void this.play(id)
  }

  playingId() {
    return this.currentId
  }

  async playChime() {
    try {
      await this.chime?.replayAsync()
    } catch {}
  }

  async startBed() {
    if (this.bed || this.disposed) {
      return
    }
    try {
      const { sound } = await Audio.Sound.createAsync(BED, {
        isLooping: true,
        volume: BED_VOLUME,
        shouldPlay: true,
      })
      if (this.disposed) {
        await sound.unloadAsync().catch(() => {})
      } else {
        this.bed = sound
      }
    } catch {}
  }
  async stopBed() {
    const b = this.bed
    this.bed = null
    if (b) {
      try {
        await b.stopAsync()
        await b.unloadAsync()
      } catch {}
    }
  }
  async pauseBed() {
    try {
      await this.bed?.pauseAsync()
    } catch {}
  }
  async resumeBed() {
    try {
      await this.bed?.playAsync()
    } catch {}
  }
  duck(on: boolean) {
    void this.bed?.setVolumeAsync(on ? BED_VOLUME * 0.5 : BED_VOLUME).catch(() => {})
  }

  async dispose() {
    this.disposed = true
    await this.stopVoice()
    await this.stopBed()
    const all = [...this.cache.values(), ...(this.chime ? [this.chime] : [])]
    this.cache.clear()
    this.chime = null
    await Promise.all(all.map((s) => s.unloadAsync().catch(() => {})))
  }
}
