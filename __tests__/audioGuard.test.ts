jest.mock('expo-av', () => {
  const mk = () => {
    const s = {
      stopped: false,
      unloaded: false,
      stopAsync: jest.fn(async () => {
        s.stopped = true
      }),
      unloadAsync: jest.fn(async () => {
        s.unloaded = true
      }),
      setVolumeAsync: jest.fn(async () => undefined),
      getStatusAsync: jest.fn(async () => ({ isLoaded: true, volume: 1 })),
    }
    return s
  }
  return { Audio: { Sound: { createAsync: jest.fn(async () => ({ sound: mk() })) } } }
})

import { Audio } from 'expo-av'
import {
  __resetAudioGuard,
  installAudioGuard,
  liveSoundCount,
  markPersistent,
  onRouteChange,
  stopAllAudio,
} from '../services/audio/audioGuard'
import { resolveMix } from '../services/voice/voiceMix'

type S = { stopped: boolean; unloaded: boolean; setVolumeAsync: jest.Mock }
const create = async () =>
  (await (Audio.Sound.createAsync as unknown as () => Promise<{ sound: S }>)()).sound
const flush = () => new Promise((r) => setTimeout(r, 400))

describe('audioGuard: audio never outlives its screen', () => {
  beforeAll(() => installAudioGuard())
  beforeEach(() => {
    __resetAudioGuard()
    onRouteChange('daily')
  })

  it('back / tab switch stops every sound with a fade', async () => {
    const voice = await create()
    const bed = await create()
    expect(liveSoundCount()).toBe(2)
    onRouteChange('home') // back
    await flush()
    expect(voice.stopped && voice.unloaded).toBe(true)
    expect(bed.stopped && bed.unloaded).toBe(true)
    expect(voice.setVolumeAsync).toHaveBeenCalled() // faded, not cut
    expect(liveSoundCount()).toBe(0)
  })

  it('a load still in flight when the person leaves is cut on arrival', async () => {
    const p = create()
    onRouteChange('home')
    const late = await p
    await flush()
    expect(late.stopped).toBe(true)
  })

  it('a re-render on the same route does not stop audio', async () => {
    const s = await create()
    onRouteChange('daily')
    await flush()
    expect(s.stopped).toBe(false)
  })

  it('only an explicitly persistent sound survives', async () => {
    const keep = await create()
    markPersistent(keep as never)
    const other = await create()
    await stopAllAudio(0)
    expect(keep.stopped).toBe(false)
    expect(other.stopped).toBe(true)
  })
})

describe('voice only: no music under guided voice', () => {
  it('music is off for yoga and breathe, even if stored on', () => {
    expect(resolveMix('breathe', null).music).toBe(false)
    expect(resolveMix('yoga', { yoga: { music: true } }, true).music).toBe(false)
  })
})
