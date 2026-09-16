import type { AppDispatch } from '../../redux/store'
import { resetBilling, setBootstrapComplete } from '../../redux/billingSlice'
import { resetMembershipPrompts } from '../../redux/membershipPromptSlice'
import { clearMemberLocalState } from './clearMemberLocalState'
import { logoutMember } from './memberAuth'
import { getSupabase } from './supabase'
import { clearPhoneOtpSession } from '../auth/phoneOtpSession'

/** Sign out on this device — clears member data and returns to welcome onboarding. */
export async function logoutToWelcome(dispatch: AppDispatch): Promise<void> {
  try {
    const supabase = getSupabase()
    if (supabase) {
      await logoutMember(supabase)
    }
  } catch {
    /* still leave this device */
  }
  // Clear cloud-backed practice data so the next member on this device
  // cannot see (or accidentally re-upload) the previous member's state.
  clearMemberLocalState(dispatch)
  dispatch(resetBilling())
  dispatch(resetMembershipPrompts())
  clearPhoneOtpSession()
  // resetBilling already sets bootstrapComplete; keep explicit for clarity.
  dispatch(setBootstrapComplete(true))
}
