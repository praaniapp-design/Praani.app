import type { AppDispatch } from '../../redux/store'
import { markDeviceWelcomeComplete } from '../../redux/billingSlice'
import { resetYoga } from '../../redux/yogaSlice'
import { resetMoodKeepOnboarding } from '../../redux/moodSlice'
import { resetDailyRoutine } from '../../redux/dailyRoutineSlice'
import { resetHomePrefs } from '../../redux/homePrefsSlice'
import { reset as resetMeditation } from '../../redux/meditationSlice'
import { resetHabits } from '../../redux/habitsSlice'
import { resetJourneys } from '../../redux/journeySlice'
import { resetSync } from '../../redux/syncSlice'
import { resetWellnessCoach } from '../../redux/wellnessCoachSlice'

/**
 * Clear cloud-backed member practice state from this device.
 * Safe because these slices are in SYNC_SLICES and can be restored on next sign-in.
 *
 * Keeps onboarding complete (mood + device flag) so Sign out does not replay welcome.
 * Do not call persistor.purge() — that would wipe install prefs too.
 */
export function clearMemberLocalState(dispatch: AppDispatch): void {
  dispatch(resetYoga())
  dispatch(resetMoodKeepOnboarding())
  dispatch(markDeviceWelcomeComplete())
  dispatch(resetDailyRoutine())
  dispatch(resetHomePrefs())
  dispatch(resetMeditation())
  dispatch(resetHabits())
  dispatch(resetJourneys())
  dispatch(resetSync())
  dispatch(resetWellnessCoach())
}
