import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { STUDIO_TAB_ACCENT, STUDIO_TAB_INACTIVE, eveningTabTheme } from '../../constants/TabTheme'
import { Icon } from '../ui/Icon'

const SIZE = 56

type Props = {
  onPress: () => void
  active?: boolean
}

/** Raised center Walk action — exact circular green button from the tab mockup. */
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
        <Animated.View style={[styles.core, active && styles.coreActive, coreStyle]}>
          <Icon
            name={active ? 'walk' : 'walk-outline'}
            size={24}
            color={active ? STUDIO_TAB_ACCENT : STUDIO_TAB_INACTIVE}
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
    marginTop: -16,
  },
  hit: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: eveningTabTheme.borderColor,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.ink,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: { elevation: 3 },
      web: {
        boxShadow: `0 4px 12px ${PraaniTheme.shadow}`,
      },
      default: {},
    }),
  },
  coreActive: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primaryLight,
  },
})
