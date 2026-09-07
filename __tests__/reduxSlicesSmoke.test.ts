/**
 * Smoke: every Redux slice reducer loads and returns a defined initial state.
 * Deep behavior is covered in billingSlice / membershipPromptSlice tests.
 */
import billingReducer, { billingInitialState } from '../redux/billingSlice'
import membershipPromptReducer, {
  membershipPromptInitialState,
} from '../redux/membershipPromptSlice'
import yogaReducer from '../redux/yogaSlice'
import moodReducer from '../redux/moodSlice'
import habitsReducer from '../redux/habitsSlice'
import dailyRoutineReducer from '../redux/dailyRoutineSlice'
import meditationReducer from '../redux/meditationSlice'
import journeyReducer from '../redux/journeySlice'
import homePrefsReducer from '../redux/homePrefsSlice'
import syncReducer from '../redux/syncSlice'

describe('redux slice smoke', () => {
  const init = { type: '@@INIT' }

  it('billing and membershipPrompt export known initial states', () => {
    expect(billingReducer(undefined, init)).toEqual(billingInitialState)
    expect(membershipPromptReducer(undefined, init)).toEqual(membershipPromptInitialState)
  })

  it('remaining slices return defined state on @@INIT', () => {
    expect(yogaReducer(undefined, init)).toBeDefined()
    expect(moodReducer(undefined, init)).toBeDefined()
    expect(habitsReducer(undefined, init)).toBeDefined()
    expect(dailyRoutineReducer(undefined, init)).toBeDefined()
    expect(meditationReducer(undefined, init)).toBeDefined()
    expect(journeyReducer(undefined, init)).toBeDefined()
    expect(homePrefsReducer(undefined, init)).toBeDefined()
    expect(syncReducer(undefined, init)).toBeDefined()
  })
})
