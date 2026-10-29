import { clipIsPlayable, stepSound } from '../services/voice/voiceCuePolicy'
import { ALL_VOICE_SESSIONS } from '../data/yoga/voice/voiceSessions'

const has = (ids: string[]) => (id: string) => ids.includes(id)

describe('yoga step audio', () => {
  it('plays the clip and one pose-change chime when the file exists', () => {
    expect(
      stepSound({ enter: 'm-settle', hold: 'h-settle' }, has(['m-settle', 'h-settle']))
    ).toEqual({
      playEnter: true,
      playHold: true,
      playChime: true,
    })
  })

  it('stays mute when the enter clip is missing, including the chime', () => {
    expect(stepSound({ enter: 'm-missing', hold: 'h-missing' }, has([]))).toEqual({
      playEnter: false,
      playHold: false,
      playChime: false,
    })
  })

  it('plays the enter cue and skips a missing hold', () => {
    expect(stepSound({ enter: 'm-settle', hold: 'h-missing' }, has(['m-settle']))).toEqual({
      playEnter: true,
      playHold: false,
      playChime: true,
    })
  })

  it('does not treat a missing intro or outro as playable', () => {
    expect(clipIsPlayable(undefined, has(['i-desk-neck']))).toBe(false)
    expect(clipIsPlayable('i-desk-neck', has([]))).toBe(false)
    expect(clipIsPlayable('i-desk-neck', has(['i-desk-neck']))).toBe(true)
  })

  it('every authored step can be decided without a file', () => {
    ALL_VOICE_SESSIONS.forEach((session) => {
      session.steps.forEach((step) => {
        const sound = stepSound(step, () => false)
        expect(sound).toEqual({ playEnter: false, playHold: false, playChime: false })
      })
      expect(clipIsPlayable(session.intro, () => false)).toBe(false)
      expect(clipIsPlayable(session.outro, () => false)).toBe(false)
    })
  })
})
