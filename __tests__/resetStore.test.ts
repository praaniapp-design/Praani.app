import {
  doneTodaySet,
  loadResetLog,
  recordCompletion,
  recordOutcome,
} from '../moment/state/resetStore'

describe('resetStore', () => {
  it('persists completions + outcome and computes today', async () => {
    const now = new Date(2026, 9, 7, 9)
    await recordCompletion('too-much-to-do', now)
    await recordCompletion('the-day-is-over', new Date(2026, 9, 6, 22))
    await recordOutcome('too-much-to-do', 'better')
    const log = await loadResetLog()
    expect(log.find((e) => e.id === 'too-much-to-do')?.outcome).toBe('better')
    expect([...doneTodaySet(log, now)]).toEqual(['too-much-to-do'])
  })
})
