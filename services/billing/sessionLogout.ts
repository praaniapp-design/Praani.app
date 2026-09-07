import type { AppDispatch } from '../../redux/store'
import { resetBilling, setBootstrapComplete } from '../../redux/billingSlice'
import { resetOnboarding } from '../../redux/moodSlice'
import { resetMembershipPrompts } from '../../redux/membershipPromptSlice'
import { logoutMember } from './memberAuth'
import { getSupabase } from './supabase'

/** Sign out and return to welcome. Session is not restored. */
export async function logoutToWelcome(dispatch: AppDispatch): Promise<void> {
  try {
    const supabase = getSupabase()
    if (supabase) {
      await logoutMember(supabase)
    }
  } catch {
    /* still leave this device */
  }
  dispatch(resetOnboarding())
  dispatch(resetBilling())
  dispatch(resetMembershipPrompts())
  dispatch(setBootstrapComplete(true))
}
