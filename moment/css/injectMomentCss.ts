import { Platform } from 'react-native'
import { MOMENT_PREMIUM_CSS } from './premiumCss'

const STYLE_ID = 'praani-moment-premium-css'

/** Inject Moment orb / button CSS once on web. Safe to call from useEffect. */
export function injectMomentCss(): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return
  }
  if (document.getElementById(STYLE_ID)) {
    return
  }
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = MOMENT_PREMIUM_CSS
  document.head.appendChild(style)
}
