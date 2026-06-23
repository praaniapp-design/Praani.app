import { Platform } from 'react-native'
import type { ViewStyle } from 'react-native'

/**
 * Web-safe vertical scroll style for raw ScrollViews.
 * body/#root use overflow:hidden on web, so scrollables must own their overflow.
 */
export const SCREEN_SCROLL_STYLE: ViewStyle =
  Platform.OS === 'web'
    ? ({ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' } as unknown as ViewStyle)
    : { flex: 1 }
