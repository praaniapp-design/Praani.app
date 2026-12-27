/**
 * "Delete my data on this phone": clears everything Praani saved locally (practice history, check-ins, reset
 * log, programs, reminders, offline choices) and cancels scheduled reminders. It does NOT sign the person out
 * or touch membership or billing, and it does not delete the cloud account (that is a server task, see
 * docs/FULL-FLEDGED-2026-10-15.md).
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { resetDailyRoutine } from '../../redux/dailyRoutineSlice'
import { resetHabits } from '../../redux/habitsSlice'
import { resetJourneys } from '../../redux/journeySlice'
import { reset as resetMeditation } from '../../redux/meditationSlice'
import { resetMoodKeepOnboarding } from '../../redux/moodSlice'
import { resetYoga } from '../../redux/yogaSlice'
import { cancelNativeReminders } from '../notifications/nativeReminders'

/** Local keys that hold practice or preference data. Anything not matched here is left alone. */
const LOCAL_PREFIXES = [
  'praani.',
  'praani_reminders',
  'praani_last_streak',
  'praani_morning',
  'praani_wind_down',
]
/** Kept: they are about being signed in on this device, not about practice. */
const KEEP = [
  'praani_phone_otp_session',
  'praani_join_install_pending',
  'praani.qaNow',
  // A withdrawn sync consent must survive a clear, or uploads would quietly start again.
  'praani.consent.v1',
]
/** An order in progress keeps its key, so a retry can never charge twice. */
const KEEP_PREFIX = 'praani.checkout.'

export function isLocalDataKey(key: string): boolean {
  return (
    !KEEP.includes(key) &&
    !key.startsWith(KEEP_PREFIX) &&
    LOCAL_PREFIXES.some((p) => key.startsWith(p))
  )
}

export async function deleteLocalPracticeData(dispatch: (a: unknown) => unknown): Promise<number> {
  dispatch(resetMoodKeepOnboarding())
  dispatch(resetYoga())
  dispatch(resetJourneys())
  dispatch(resetHabits())
  dispatch(resetMeditation())
  dispatch(resetDailyRoutine())
  let removed = 0
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter(isLocalDataKey)
    if (keys.length) {
      await AsyncStorage.multiRemove(keys)
      removed = keys.length
    }
  } catch {
    /* best effort: redux slices are already cleared */
  }
  await cancelNativeReminders()
  return removed
}
