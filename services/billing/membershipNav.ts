import type { MainStackParamList } from '../../types'

type Opener = () => void
type OtpVerifyOpener = (params?: MainStackParamList['OtpVerify']) => void

let membershipOpener: Opener | null = null
let otpVerifyOpener: OtpVerifyOpener | null = null

export function registerMembershipOpener(fn: Opener | null): void {
  membershipOpener = fn
}

export function openMembershipScreen(): boolean {
  if (!membershipOpener) {
    return false
  }
  membershipOpener()
  return true
}

export function registerOtpVerifyOpener(fn: OtpVerifyOpener | null): void {
  otpVerifyOpener = fn
}

/**
 * Open the central OTP verify screen.
 * @param params.phone optional prefill phone
 * @param params.reason 'signup' | 'signin' | 'payment-gate'
 * @param params.returnTo optional screen name to navigate to after success
 */
export function openOtpVerifyScreen(params?: MainStackParamList['OtpVerify']): boolean {
  if (!otpVerifyOpener) {
    return false
  }
  otpVerifyOpener(params)
  return true
}
