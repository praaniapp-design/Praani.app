import { combineReducers } from '@reduxjs/toolkit'
import billingReducer from './billingSlice'
import meditationReducer from './meditationSlice'
import yogaReducer from './yogaSlice'

const rootReducer = combineReducers({
  billing: billingReducer,
  meditation: meditationReducer,
  yoga: yogaReducer,
})

export default rootReducer
