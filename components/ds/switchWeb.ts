/**
 * react-native-web draws an "on" Switch with its own teal thumb and ignores thumbColor for that state.
 * Spread this on every Switch so web matches the native look. No-op on native.
 */
import { Platform } from 'react-native'
import Theme from '../../constants/theme'

export const SWITCH_WEB: Record<string, unknown> =
  Platform.OS === 'web'
    ? {
        activeThumbColor: Theme.color.accent,
        activeTrackColor: Theme.color.accentDeep,
        style: { width: 52, height: 28 },
      }
    : {}
