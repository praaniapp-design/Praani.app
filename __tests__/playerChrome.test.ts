import { ALL_VOICE_SESSIONS } from '../data/yoga/voice/voiceSessions'
import { cueBelow, nextStepCue, segmentFills } from '../components/yoga/playerChrome'

describe('yoga player chrome', () => {
  const lunch = ALL_VOICE_SESSIONS.find((s) => s.id === 'desk-afterlunch')!

  it('fills segments up to the real step, for both sides of a pair', () => {
    expect(segmentFills(lunch.steps.length, 0, 0)).toEqual([0, 0, 0, 0, 0, 0, 0, 0])
    const right = lunch.steps.findIndex((s) => s.key === 'stand-twist-r')
    const left = lunch.steps.findIndex((s) => s.key === 'stand-twist-l')
    expect(segmentFills(lunch.steps.length, right, 0.25)[right]).toBe(0.25)
    expect(
      segmentFills(lunch.steps.length, right, 0.25)
        .slice(0, right)
        .every((n) => n === 1)
    ).toBe(true)
    expect(segmentFills(lunch.steps.length, left, 0)[right]).toBe(1)
    expect(segmentFills(lunch.steps.length, left, 0)[left]).toBe(0)
  })

  it('NEXT and LAST STEP follow that same index', () => {
    const right = lunch.steps.findIndex((s) => s.key === 'stand-twist-r')
    expect(nextStepCue(lunch.steps, right)).toEqual({
      label: 'NEXT',
      name: 'Standing twist, left',
      sec: 20,
    })
    expect(nextStepCue(lunch.steps, lunch.steps.length - 1).label).toBe('LAST STEP')
    expect(nextStepCue(lunch.steps, 0).name).toBe(lunch.steps[1].name)
  })

  it('does not repeat the ring title in the line below', () => {
    expect(cueBelow('March on the spot', 'March on the spot. Swing your arms gently.', true)).toBe(
      'Swing your arms gently.'
    )
    expect(
      cueBelow(
        'Ear to right shoulder',
        'Ear toward your right shoulder. Keep the left shoulder heavy. Breathe out slowly.',
        true
      )
    ).toBe('Keep the left shoulder heavy. Breathe out slowly.')
    expect(
      cueBelow(
        'Calf raises',
        'Rise onto your toes, and lower slowly. Hold the desk if you like.',
        true
      )
    ).toBe('Rise onto your toes, and lower slowly. Hold the desk if you like.')
    expect(cueBelow('Soft-knee fold', 'Soften your knees and fold.', false)).toBe(
      'Soften your knees and fold.'
    )
  })
})
