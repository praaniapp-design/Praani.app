import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { WALK_TAB_ORB_COLORS } from '../../constants/TabTheme'
import { StudioTabOrb } from './StudioTabOrb'

const SIZE = 58

type Props = {
  onPress: () => void
  active?: boolean
}

/** Raised center Walk action — circular gradient orb matching the product sample. */
export function WalkCenterButton({ onPress, active = false }: Props): React.ReactElement {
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
        accessibilityLabel="Start Walk session"
        style={styles.hit}
      >
        <Animated.View style={coreStyle}>
          <StudioTabOrb
            icon={active ? 'walk' : 'walk-outline'}
            active
            size={SIZE}
            colors={WALK_TAB_ORB_COLORS}
          />
        </Animated.View>
      </Pressable>
    </View>
  )
}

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
