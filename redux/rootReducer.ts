import { combineReducers } from '@reduxjs/toolkit'
import billingReducer from './billingSlice'
import homePrefsReducer from './homePrefsSlice'
import dailyRoutineReducer from './dailyRoutineSlice'
import meditationReducer from './meditationSlice'
import moodReducer from './moodSlice'
import yogaReducer from './yogaSlice'

const rootReducer = combineReducers({
  billing: billingReducer,
  homePrefs: homePrefsReducer,
  dailyRoutine: dailyRoutineReducer,
  meditation: meditationReducer,
  mood: moodReducer,
  yoga: yogaReducer,
})

export default rootReducer
