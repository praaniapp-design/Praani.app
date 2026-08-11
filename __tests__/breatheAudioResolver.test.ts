import { resolveAudioForPhase, isTibetanBellPhase } from '../utils/breatheAudioResolver'

describe('breatheAudioResolver', () => {
  it('returns none when mode is off, music, or phase is zero', () => {
    expect(resolveAudioForPhase(4000, 'inhale', 'disabled').kind).toBe('none')
    expect(resolveAudioForPhase(4000, 'hold', 'music').kind).toBe('none')
    expect(resolveAudioForPhase(0, 'hold', 'voice').kind).toBe('none')
  })

  it('is silent on inhale and exhale in voice mode (hold cue only)', () => {
    expect(resolveAudioForPhase(1200, 'inhale', 'voice').kind).toBe('none')
    expect(resolveAudioForPhase(1200, 'inhaleMore', 'voice').kind).toBe('none')
    expect(resolveAudioForPhase(4000, 'exhale', 'voice').kind).toBe('none')
    expect(resolveAudioForPhase(5500, 'sighOut', 'voice').kind).toBe('none')
    expect(resolveAudioForPhase(6000, 'hum', 'voice').kind).toBe('none')
    expect(resolveAudioForPhase(4000, 'ha', 'voice').kind).toBe('none')
  })

  it('plays Laura hold voice only for hold in voice mode', () => {
    expect(resolveAudioForPhase(4000, 'hold', 'voice')).toEqual({
      kind: 'voiceCue',
      audioId: 'hold',
    })
  })

  it('marks Tibetan bell helper as unused (deprecated)', () => {
    expect(isTibetanBellPhase('inhale')).toBe(false)
    expect(isTibetanBellPhase('exhale')).toBe(false)
    expect(isTibetanBellPhase('hold')).toBe(false)
  })
})
