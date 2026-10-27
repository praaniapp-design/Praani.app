import catalog from '../data/listen-essentials.json'
import {
  DEFAULT_BED_SCALE,
  SOUND_CREDITS,
  SOUND_LOOPS,
  bedScaleFor,
  resolveSoundLoopId,
  soundModule,
  soundSource,
  soundUrl,
} from '../services/sounds/soundLoops'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { BREATHE_SETTINGS_DEFAULTS, getBreatheSettings } from '../services/breathe/breatheSettings'
import AsyncStorage from '@react-native-async-storage/async-storage'

describe('bundled Sounds loops', () => {
  it('every loop has a bundled file, a licence and an under-reset scale', () => {
    expect(SOUND_LOOPS.length).toBeGreaterThanOrEqual(6)
    for (const s of SOUND_LOOPS) {
      expect(soundModule(s.id)).toBeDefined()
      expect(['CC0 1.0', 'Praani original']).toContain(s.credit.license)
      expect(s.bedScale).toBeGreaterThan(0)
      expect(s.bedScale).toBeLessThanOrEqual(1)
    }
  })
  it('catalog lists exactly the bundled loops, no remote streams', () => {
    const ids = catalog.ambient.map((a) => a.id)
    expect(ids).toEqual(SOUND_LOOPS.map((s) => s.id))
    for (const a of catalog.ambient) {
      expect(a.audioUrl).toBe(soundUrl(a.id))
    }
    const built = getBundledEssentialsCatalog().ambient
    expect(built.map((a) => a.id)).toEqual(ids)
    expect(built.every((a) => a.audioUrl.startsWith('praani-sound://'))).toBe(true)
  })
  it('resolves ids, scheme urls, legacy ids and old stream urls', () => {
    expect(resolveSoundLoopId('rain')).toBe('rain')
    expect(resolveSoundLoopId('praani-sound://waves')).toBe('waves')
    expect(resolveSoundLoopId('chimes-and-tones')).toBe('calm')
    expect(resolveSoundLoopId('https://x.example/backgroundsounds/static-noise-8088.mp3')).toBe(
      'brown-noise'
    )
    expect(resolveSoundLoopId('https://x.example/other.mp3')).toBeNull()
    expect(resolveSoundLoopId('')).toBeNull()
  })
  it('under-reset scale puts a −24 LUFS loop about 14 dB under the −16 LUFS voice', () => {
    for (const s of SOUND_LOOPS) {
      const underVoice = -16 - (-24 + 20 * Math.log10(bedScaleFor(s.id)))
      expect(underVoice).toBeGreaterThanOrEqual(13.5)
      expect(underVoice).toBeLessThanOrEqual(16.5)
    }
    expect(bedScaleFor('nope')).toBe(DEFAULT_BED_SCALE)
  })
  it('soundSource only ever returns a bundled file (old URLs map to it, unknowns throw)', async () => {
    await expect(soundSource('praani-sound://rain')).resolves.toBe(soundModule('rain'))
    await expect(soundSource('https://old.example/rain-30024.mp3')).resolves.toBe(
      soundModule('rain')
    )
    await expect(soundSource('https://x.example/unknown.mp3')).rejects.toThrow()
  })
  it('credits name every third-party loop', () => {
    expect(SOUND_CREDITS.length).toBe(
      SOUND_LOOPS.filter((s) => s.credit.license !== 'Praani original').length
    )
    expect(SOUND_CREDITS.join(' ')).toMatch(/CC0/)
  })
  it('Breathe settings migrate an old stream-URL soundscape to the bundled loop', async () => {
    await AsyncStorage.setItem(
      '@breathe/settings',
      JSON.stringify({
        selectedSoundscapeId: 'safe-haven',
        selectedSoundscapeUrl: 'https://old.example/backgroundsounds/safe-haven-30024.mp3',
        selectedSoundscapeTitle: 'Safe',
      })
    )
    const s = await getBreatheSettings()
    expect(s.selectedSoundscapeId).toBe('calm')
    expect(s.selectedSoundscapeUrl).toBe('praani-sound://calm')
    expect(BREATHE_SETTINGS_DEFAULTS.selectedSoundscapeUrl).toBe('praani-sound://calm')
  })
})
