import type { AppDispatch } from '../../redux/store'
import { requestOpenCheckout } from '../../redux/membershipPromptSlice'

/**
 * Open Membership after the next navigator mount (e.g. leaving onboarding).
 * Home (Main) mounts first; MembershipNavBinder then pushes KitJoin so Back
 * returns to Home. Do not rewrite the URL to `/membership` here — that made
 * KitJoin the only stack screen and Back had nowhere to go.
 */
export function queueOpenMembershipCheckout(dispatch: AppDispatch): void {
  dispatch(requestOpenCheckout())
}
