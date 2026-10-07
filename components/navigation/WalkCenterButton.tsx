import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { MOMENT_TAB_ORB_COLORS } from '../../constants/TabTheme'
import { StudioTabOrb } from './StudioTabOrb'

const SIZE = 58

type Props = {
  onPress: () => void
  active?: boolean
}

/**
 * Raised center Moment action — forest-green orb (studio dock).
 * Opens the Moment sphere screen (routeReset: time hero + chips → reset player).
 */
export function MomentCenterButton({ onPress, active = false }: Props): React.ReactElement {
  const press = useSharedValue(1)

  const coreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }],
  }))

  const handlePressIn = () => {
    press.value = withSpring(0.94, { damping: 14, stiffness: 280 })
  }

  const handlePressOut = () => {
    press.value = withSpring(1, { damping: 12, stiffness: 220 })
  }

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onPress()
  }

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel="Open Moment — about 90 seconds for right now"
        testID="moment-center-fab"
        style={styles.hit}
      >
        <Animated.View style={coreStyle}>
          <StudioTabOrb
            icon={active ? 'sparkle' : 'sparkles'}
            active
            size={SIZE}
            colors={MOMENT_TAB_ORB_COLORS}
          />
        </Animated.View>
      </Pressable>
    </View>
  )
}

/** @deprecated Use MomentCenterButton — center dock is Moment, not Walk. */
export const WalkCenterButton = MomentCenterButton

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
  },
  hit: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
