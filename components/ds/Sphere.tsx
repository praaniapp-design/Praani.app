import React from 'react'
import { Platform, StyleSheet, View, ViewStyle } from 'react-native'
import { Animated } from 'react-native'
import Theme from '../../constants/theme'
import { useBreath } from './motion'

/** The Praani sphere: soft mint glow, pearl highlight, 8s breath. One per screen, never decorative noise. */
export function Sphere({ size = 180, style }: { size?: number; style?: ViewStyle }) {
  const b = useBreath()
  const web = Platform.OS === 'web'
  return (
    <View
      style={[
        { width: size * 1.5, height: size * 1.5, alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: size, backgroundColor: Theme.color.sphereGlow, opacity: 0.35 },
          web ? ({ filter: 'blur(36px)' } as object) : null,
          b.halo,
        ]}
      />
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: Theme.color.accentDeep,
            borderWidth: 1,
            borderColor: 'rgba(238,243,238,0.22)',
          },
          web
            ? ({
                backgroundImage:
                  'radial-gradient(circle at 34% 28%, #E6F2E9 0%, #9CC7AE 38%, #3F6F58 72%, #16302A 100%)',
                boxShadow: '0 0 60px rgba(143,209,168,.28), inset 0 -12px 30px rgba(11,20,17,.35)',
              } as object)
            : null,
          b.core,
        ]}
      />
    </View>
  )
}
