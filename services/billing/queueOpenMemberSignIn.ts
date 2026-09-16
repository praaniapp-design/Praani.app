import type { AppDispatch } from '../../redux/store'
import { requestOpenSignIn } from '../../redux/membershipPromptSlice'

/**
 * After onboarding, open existing-member sign-in (mobile OTP).
 * Session persists on this device until Sign out.
 */
export function queueOpenMemberSignIn(dispatch: AppDispatch): void {
  dispatch(requestOpenSignIn())
}
