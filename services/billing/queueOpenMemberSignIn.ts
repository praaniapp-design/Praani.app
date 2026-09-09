import type { AppDispatch } from '../../redux/store'
import { requestOpenSignIn } from '../../redux/membershipPromptSlice'

/**
 * After onboarding, open the lightest existing-member path:
 * membership unlock with mobile + PIN (session persists on this device after that).
 */
export function queueOpenMemberSignIn(dispatch: AppDispatch): void {
  dispatch(requestOpenSignIn())
}
