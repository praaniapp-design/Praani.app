import { resolveAudioForPhase, isTibetanBellPhase } from '../utils/breatheAudioResolver'

describe('breatheAudioResolver', () => {
  it('returns none when mode is off or phase is zero', () => {
    expect(resolveAudioForPhase(4000, 'inhale', 'disabled').kind).toBe('none')
    expect(resolveAudioForPhase(0, 'inhale', 'voice').kind).toBe('none')
  })

  it('plays Tibetan bell for inhale and exhale', () => {
    expect(resolveAudioForPhase(1200, 'inhale', 'voice').kind).toBe('tibetanBell')
    expect(resolveAudioForPhase(1200, 'inhaleMore', 'voice').kind).toBe('tibetanBell')
    expect(resolveAudioForPhase(4000, 'exhale', 'voice').kind).toBe('tibetanBell')
    expect(resolveAudioForPhase(4000, 'inhale', 'music').kind).toBe('tibetanBell')
    expect(resolveAudioForPhase(4000, 'exhale', 'music').kind).toBe('tibetanBell')
  })

  it('plays Tibetan bell for specialty phases', () => {
    expect(resolveAudioForPhase(5500, 'sighOut', 'voice').kind).toBe('tibetanBell')
    expect(resolveAudioForPhase(6000, 'hum', 'voice').kind).toBe('tibetanBell')
    expect(resolveAudioForPhase(4000, 'ha', 'voice').kind).toBe('tibetanBell')
  })

  it('plays Laura hold voice only for hold', () => {
    expect(resolveAudioForPhase(4000, 'hold', 'voice')).toEqual({
      kind: 'voiceCue',
      audioId: 'hold',
    })
    expect(resolveAudioForPhase(4000, 'hold', 'music')).toEqual({
      kind: 'voiceCue',
      audioId: 'hold',
    })
  })

  it('classifies tibetan bell phases', () => {
    expect(isTibetanBellPhase('inhale')).toBe(true)
    expect(isTibetanBellPhase('exhale')).toBe(true)
    expect(isTibetanBellPhase('hold')).toBe(false)
  })

  it('skips very short non-hold phases in bell mode', () => {
    expect(resolveAudioForPhase(500, 'exhale', 'music').kind).toBe('none')
    expect(resolveAudioForPhase(4000, 'hold', 'music').kind).toBe('voiceCue')
  })
})
