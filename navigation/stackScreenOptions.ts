import { Platform } from 'react-native'
import type { StackNavigationOptions } from '@react-navigation/stack'

/** Stack transitions can break on react-native-web; keep card presentation and no gestures. */
export const stackScreenOptions: StackNavigationOptions =
  Platform.OS === 'web'
    ? {
        animationEnabled: false,
        gestureEnabled: false,
        presentation: 'card',
        cardStyle: { flex: 1 },
      }
    : {}

/** Use on screens that set presentation: 'modal' — web forces card stack presentation. */
export const webSafeModalOptions: StackNavigationOptions =
  Platform.OS === 'web' ? { presentation: 'card' } : {}
