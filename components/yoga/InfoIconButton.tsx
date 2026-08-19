import React from 'react'
import { Platform, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import YogaSessionTheme from '../../constants/YogaSessionTheme'

/** Default matches GuidedSession studio accent / play button. */
const INFO_FILL = YogaSessionTheme.accent
const INFO_LETTER = PraaniTheme.card

type Props = {
  onPress: () => void
  /** Circle fill color. Defaults to session leaf green. */
  color?: string
  size?: number
  style?: ViewStyle
  accessibilityLabel?: string
}

/**
 * Filled circle with a cream stylized “i”.
 * Drawn in SVG so it never collapses to a plain dot.
 */
export function InfoIconButton({
  onPress,
  color = INFO_FILL,
  size = 30,
  style,
  accessibilityLabel = 'Pose instructions',
}: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.btn, { width: size + 8, height: size + 8 }, style]}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="11" fill={color} />
        {/* Stylized lowercase i — stem + serif base + dot */}
        <Path
          d="M11.15 9.2h1.7v7.05c0 .55.12.85.55 1.05.18.08.42.12.72.12h.35v.95H10.2v-.95h.28c.38 0 .58-.18.58-.58V9.2zm.05-3.55c0-.72.5-1.2 1.15-1.2.68 0 1.15.48 1.15 1.2 0 .7-.47 1.18-1.15 1.18-.65 0-1.15-.48-1.15-1.18z"
          fill={INFO_LETTER}
        />
      </Svg>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.24,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
})
