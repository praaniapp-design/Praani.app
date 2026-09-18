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

  it('opens weekday workout video without sending the user Home', () => {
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
        label: 'Workout video',
      },
    ]

    expect(navigateToResetStep(navigation, 'daily-4', 0, steps)).toBe(true)
    expect(navigate).not.toHaveBeenCalled()
    expect(replace).toHaveBeenCalledWith('GuidedVideoPlayer', {
      videoId: 'daily_workout_friday',
      resetFlowId: 'daily-4',
      resetStepIndex: 0,
    })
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
