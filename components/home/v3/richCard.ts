import { Platform } from 'react-native'
/** Shared soft lift for Home cards on web. */
export const richCard = (
  Platform.OS === 'web'
    ? { boxShadow: '0 1px 2px rgba(16,48,36,.05), 0 6px 20px rgba(16,48,36,.05)' }
    : null
) as object | null
