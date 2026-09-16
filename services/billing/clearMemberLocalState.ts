import type { AppDispatch } from '../../redux/store'
import { resetYoga } from '../../redux/yogaSlice'
import { resetMood } from '../../redux/moodSlice'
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
 * Resets mood (including onboarding) so Sign out returns to the welcome flow.
 * Do not call persistor.purge() — that would wipe install prefs too.
 */
export function clearMemberLocalState(dispatch: AppDispatch): void {
  dispatch(resetYoga())
  dispatch(resetMood())
  dispatch(resetDailyRoutine())
  dispatch(resetHomePrefs())
  dispatch(resetMeditation())
  dispatch(resetHabits())
  dispatch(resetJourneys())
  dispatch(resetSync())
  dispatch(resetWellnessCoach())
}
