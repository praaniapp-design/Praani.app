import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { STUDIO_TAB_ACCENT } from '../../constants/TabTheme'
import { Icon } from '../ui/Icon'

const WALK_CTA = PraaniTheme.primary
const SIZE = 58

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
        {!active ? <View style={styles.halo} pointerEvents="none" /> : null}
        <Animated.View style={[styles.core, active && styles.coreActive, coreStyle]}>
          <Icon
            name={active ? 'walk' : 'walk-outline'}
            size={26}
            color={active ? PraaniTheme.card : STUDIO_TAB_ACCENT}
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
  halo: {
    position: 'absolute',
    width: SIZE + 8,
    height: SIZE + 8,
    borderRadius: (SIZE + 8) / 2,
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
  },
  core: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.accentLine,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 14,
      },
      android: { elevation: 6 },
      web: {
        boxShadow: `0 6px 18px ${HomeStudioTheme.accentGlow}`,
      },
      default: {},
    }),
  },
  coreActive: {
    borderColor: WALK_CTA,
    backgroundColor: WALK_CTA,
    ...Platform.select({
      ios: {
        shadowColor: WALK_CTA,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 16,
      },
      android: { elevation: 8 },
      web: {
        boxShadow: '0 8px 22px rgba(62, 117, 100, 0.32)',
      },
      default: {},
    }),
  },
})
