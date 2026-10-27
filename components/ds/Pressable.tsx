import React, { useRef } from 'react'
import {
  Animated,
  Platform,
  Pressable as RNPressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native'

let haptics: {
  impactAsync?: (s: unknown) => Promise<void>
  ImpactFeedbackStyle?: { Light: unknown }
} | null = null
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  haptics = Platform.OS === 'web' ? null : require('expo-haptics')
} catch {
  haptics = null
}

/** Press feedback: spring to 0.97 + light haptic on native. Enforces 44px min tap target. */
export function PressScale({
  style,
  containerStyle,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: PressableProps & {
  style?: StyleProp<ViewStyle>
  containerStyle?: StyleProp<ViewStyle>
  children: React.ReactNode
}) {
  const v = useRef(new Animated.Value(1)).current
  const to = (x: number) =>
    Animated.spring(v, {
      toValue: x,
      useNativeDriver: Platform.OS !== 'web',
      speed: 40,
      bounciness: 4,
    }).start()
  return (
    <RNPressable
      accessibilityRole="button"
      hitSlop={6}
      {...rest}
      style={containerStyle}
      onPressIn={(e) => {
        to(0.97)
        haptics?.impactAsync?.(haptics.ImpactFeedbackStyle?.Light).catch?.(() => {})
        onPressIn?.(e)
      }}
      onPressOut={(e) => {
        to(1)
        onPressOut?.(e)
      }}
    >
      <Animated.View style={[{ minHeight: 44 }, style, { transform: [{ scale: v }] }]}>
        {children}
      </Animated.View>
    </RNPressable>
  )
}
