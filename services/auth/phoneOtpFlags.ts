/**
 * Phone OTP (MSG91) is switched off: Google is the only sign-in.
 * The MSG91 code paths stay in the codebase; set EXPO_PUBLIC_PHONE_OTP=true to bring them back.
 */
export const phoneOtpEnabled = process.env.EXPO_PUBLIC_PHONE_OTP === 'true'
