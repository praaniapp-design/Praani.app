import * as Haptics from 'expo-haptics'
import React from 'react'
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

const SIZE = 64
const WALK_BTN = require('../../assets/images/walk-tab-button.png')

type Props = {
  onPress: () => void
}

/** Raised center Walk action — exact circular green button from the tab mockup. */
export function WalkCenterButton({ onPress }: Props): React.ReactElement {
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
        <Animated.View style={[styles.core, coreStyle]}>
          <Image source={WALK_BTN} style={styles.image} resizeMode="contain" />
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
    marginTop: -28,
  },
  hit: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.45,
        shadowRadius: 10,
      },
      android: { elevation: 10 },
      web: {
        boxShadow: '0 8px 18px rgba(74, 222, 128, 0.35)',
      },
      default: {},
    }),
  },
  image: {
    width: SIZE,
    height: SIZE,
  },
})
