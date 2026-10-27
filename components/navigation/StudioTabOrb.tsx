import React from 'react'
import { Platform, StyleSheet, View, ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'

export type TabOrbPalette = {
  /** Active / focused gradient (top → bottom). */
  gradient: readonly [string, string]
  /** Idle / unfocused gradient. */
  gradientMuted: readonly [string, string]
}

type Props = {
  icon: IconName
  active?: boolean
  size?: number
  colors: TabOrbPalette
  style?: ViewStyle
}

/**
 * Circular tab control — white ring, soft shadow, green gradient fill, white glyph.
 * Matches the polished Walk sample; palette is per-tab.
 */
export function StudioTabOrb({
  icon,
  active = false,
  size = 46,
  colors,
  style,
}: Props): React.ReactElement {
  const ring = Math.max(3, Math.round(size * 0.07))
  const inner = size - ring * 2
  const iconSize = Math.round(size * 0.42)
  const gradient = active ? colors.gradient : colors.gradientMuted

  return (
    <View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: ring,
          padding: 0,
        },
        active ? styles.ringActive : null,
        style,
      ]}
    >
      <LinearGradient
        colors={[gradient[0], gradient[1]]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={{
          width: inner,
          height: inner,
          borderRadius: inner / 2,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={iconSize} color="#0B1411" />
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  ring: {
    backgroundColor: '#14231D',
    borderColor: '#EEF3EE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
    ...Platform.select({
      ios: {
        shadowColor: '#EEF3EE',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
      },
      android: { elevation: 5 },
      web: {
        boxShadow: '0 4px 12px rgba(220,235,225,0.14)',
      },
      default: {},
    }),
  },
  ringActive: {
    ...Platform.select({
      ios: {
        shadowOpacity: 0.22,
        shadowRadius: 12,
      },
      android: { elevation: 7 },
      web: {
        boxShadow: '0 6px 16px rgba(220,235,225,0.2)',
      },
      default: {},
    }),
  },
})
