import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface HomePrefsState {
  /** ISO timestamp — first time Home prescription mounted */
  firstOpenAt: string | null
  socialProofDismissed: boolean
}

const initialState: HomePrefsState = {
  firstOpenAt: null,
  socialProofDismissed: false,
}

const homePrefsSlice = createSlice({
  name: 'homePrefs',
  initialState,
  reducers: {
    recordFirstHomeOpen(state) {
      if (!state.firstOpenAt) {
        state.firstOpenAt = new Date().toISOString()
      }
    },
    dismissSocialProof(state) {
      state.socialProofDismissed = true
    },
    resetHomePrefs: () => initialState,
  },
})

export const { recordFirstHomeOpen, dismissSocialProof, resetHomePrefs } = homePrefsSlice.actions
export default homePrefsSlice.reducer
