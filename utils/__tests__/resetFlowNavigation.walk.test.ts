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

    navigateToResetStep(navigation, 'daily-1', 0, steps)

    expect(replace).toHaveBeenCalledWith('WalkSession', {
      targetMinutes: 15,
      resetFlowId: 'daily-1',
      resetStepIndex: 0,
    })
  })
})
