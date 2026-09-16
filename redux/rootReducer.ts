import { combineReducers } from '@reduxjs/toolkit'
import journeyReducer from './journeySlice'
import billingReducer from './billingSlice'
import homePrefsReducer from './homePrefsSlice'
import dailyRoutineReducer from './dailyRoutineSlice'
import habitsReducer from './habitsSlice'
import meditationReducer from './meditationSlice'
import moodReducer from './moodSlice'
import syncReducer from './syncSlice'
import yogaReducer from './yogaSlice'
import membershipPromptReducer from './membershipPromptSlice'
import wellnessCoachReducer from './wellnessCoachSlice'

const rootReducer = combineReducers({
  billing: billingReducer,
  homePrefs: homePrefsReducer,
  dailyRoutine: dailyRoutineReducer,
  habits: habitsReducer,
  meditation: meditationReducer,
  mood: moodReducer,
  sync: syncReducer,
  yoga: yogaReducer,
  journey: journeyReducer,
  membershipPrompt: membershipPromptReducer,
  wellnessCoach: wellnessCoachReducer,
})

export default rootReducer
