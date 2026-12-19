import { navigateToResetStep } from '../resetFlowNavigation'
import type { DailyRoutineStep } from '../../data/resetProtocols'

describe('navigateToResetStep walk modality', () => {
  it('replaces to WalkSession with targetMinutes and flow params', () => {
    const replace = jest.fn()
    const navigate = jest.fn()
    const navigation = {
      replace,
      navigate,
    } as unknown as Parameters<typeof navigateToResetStep>[0]

    const steps: DailyRoutineStep[] = [
      { modality: 'walk', targetMinutes: 15, label: 'Walk · 15 min' },
    ]

    expect(navigateToResetStep(navigation, 'daily-1', 0, steps)).toBe(true)

    expect(replace).toHaveBeenCalledWith('WalkSession', {
      targetMinutes: 15,
      resetFlowId: 'daily-1',
      resetStepIndex: 0,
    })
  })

  it('skips a saved third-party video step instead of opening a dead player', () => {
    const replace = jest.fn()
    const navigate = jest.fn()
    const navigation = {
      replace,
      navigate,
    } as unknown as Parameters<typeof navigateToResetStep>[0]

    const steps: DailyRoutineStep[] = [
      {
        modality: 'guided_video',
        videoId: 'daily_workout_friday',
        durationMin: 30,
        label: 'Video',
      },
    ]

    expect(navigateToResetStep(navigation, 'daily-4', 0, steps)).toBe(false)
    expect(replace).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('returns false for a missing step without navigating away', () => {
    const replace = jest.fn()
    const navigate = jest.fn()
    const navigation = {
      replace,
      navigate,
    } as unknown as Parameters<typeof navigateToResetStep>[0]

    expect(navigateToResetStep(navigation, 'daily-1', 0, [])).toBe(false)
    expect(replace).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })
})
