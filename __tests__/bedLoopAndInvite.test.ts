import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  __resetBedMem,
  bedSources,
  bedTitle,
  loadBedSettings,
  saveBedSettings,
  SOUND_LOOP_BED_SCALE,
} from '../moment/state/bedSettings'
import { bedScaleFor } from '../services/sounds/soundLoops'
import {
  __resetEarbudsSession,
  earbudsMomentShown,
  markEarbudsMomentShown,
  onEarbudsMoment,
  showPostResetInvite,
} from '../components/billing/earbudsSession'

const rain = { id: 'rain', title: 'Gentle Rain', url: 'praani-sound://rain' }

describe('Sounds loop as reset bed', () => {
  beforeEach(async () => {
    __resetBedMem()
    await AsyncStorage.clear()
  })
  it('defaults to Cosmic Waves loop then fade fallback', async () => {
    const s = await loadBedSettings()
    expect(bedTitle(s)).toBe('Cosmic Waves')
    expect(bedSources(s).map((x) => x.kind)).toEqual(['cosmic-loop', 'cosmic-fade'])
  })
  it('chosen loop plays first (scaled under voice), falling back to Cosmic Waves', async () => {
    const s = await saveBedSettings({ loop: rain })
    expect(bedTitle(s)).toBe('Gentle Rain')
    const src = bedSources(s)
    expect(SOUND_LOOP_BED_SCALE).toBe(0.5)
    expect(src[0]).toEqual({
      kind: 'custom',
      url: rain.url,
      isLooping: true,
      scale: bedScaleFor(rain.url),
    })
    expect(src.slice(1).map((x) => x.kind)).toEqual(['cosmic-loop', 'cosmic-fade'])
  })
  it('persists, keeps loop across other patches, and null resets to default', async () => {
    await saveBedSettings({ loop: rain })
    await saveBedSettings({ level: 0.5 })
    __resetBedMem()
    const s = await loadBedSettings()
    expect(s.loop?.id).toBe('rain')
    expect(s.level).toBe(0.5)
    const d = await saveBedSettings({ loop: null })
    expect(d.loop).toBeUndefined()
    expect(bedTitle(d)).toBe('Cosmic Waves')
  })
  it('ignores invalid loops (anything but a bundled praani-sound:// loop)', async () => {
    const s = await saveBedSettings({ loop: { id: 'x', title: 'X', url: 'file:///etc/x' } })
    expect(s.loop).toBeUndefined()
    const r = await saveBedSettings({
      loop: { id: 'rain', title: 'Rain', url: 'https://cdn.example.com/rain.mp3' },
    })
    expect(r.loop).toBeUndefined()
  })
  it('migrates a saved stream-URL pick from older builds to the bundled loop', async () => {
    await AsyncStorage.setItem(
      'praani.bed.v1',
      JSON.stringify({
        enabled: true,
        level: 1,
        loop: {
          id: 'french-cafe',
          title: 'French cafe',
          url: 'https://old.example/backgroundsounds/french-cafe-24024.mp3',
        },
      })
    )
    const s = await loadBedSettings()
    expect(s.loop).toEqual({ id: 'cafe', title: 'French cafe', url: 'praani-sound://cafe' })
  })
})

describe('earbuds moment once per session', () => {
  beforeEach(() => __resetEarbudsSession())
  const base = {
    isMember: false,
    momentShownThisSession: false,
    momentPending: false,
    momentWillShow: false,
  }
  it('shows invite only for non-members with no earbuds moment this session', () => {
    expect(showPostResetInvite(base)).toBe(true)
    expect(showPostResetInvite({ ...base, isMember: true })).toBe(false)
    expect(showPostResetInvite({ ...base, momentWillShow: true })).toBe(false)
    expect(showPostResetInvite({ ...base, momentPending: true })).toBe(false)
    expect(showPostResetInvite({ ...base, momentShownThisSession: true })).toBe(false)
  })
  it('session flag flips once and notifies', () => {
    const f = jest.fn()
    const off = onEarbudsMoment(f)
    expect(earbudsMomentShown()).toBe(false)
    markEarbudsMomentShown()
    markEarbudsMomentShown()
    expect(earbudsMomentShown()).toBe(true)
    expect(f).toHaveBeenCalledTimes(1)
    off()
  })
})
