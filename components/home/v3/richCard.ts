import { Platform } from 'react-native'
/** Shared lit-surface treatment for Home cards on web: soft tinted glows, depth, top highlight. */
export const richCard = (
  Platform.OS === 'web'
    ? {
        backgroundImage:
          'radial-gradient(90% 120% at 100% 0%, rgba(233,201,139,0.12) 0%, rgba(233,201,139,0) 55%), radial-gradient(80% 100% at 0% 100%, rgba(143,209,168,0.13) 0%, rgba(143,209,168,0) 60%), linear-gradient(170deg,#1B2E26 0%,#14231D 80%)',
        boxShadow: '0 14px 32px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.06)',
        borderColor: 'rgba(143,209,168,0.18)',
      }
    : null
) as object | null
