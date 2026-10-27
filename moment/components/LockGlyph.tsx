import React from 'react'
import Svg, { Path, Rect } from 'react-native-svg'

/** Small padlock for locked rows. Colour comes from the caller (theme token), never hard-coded here. */
export function LockGlyph({ size = 14, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" accessibilityElementsHidden>
      <Rect x={3} y={7} width={10} height={7} rx={2} fill="none" stroke={color} strokeWidth={1.4} />
      <Path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" fill="none" stroke={color} strokeWidth={1.4} />
    </Svg>
  )
}
