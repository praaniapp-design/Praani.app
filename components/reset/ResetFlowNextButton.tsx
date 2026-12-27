import React, { useRef } from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/night/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Props = {
  onPress: () => void
  label?: string
  /** Pin to bottom-right of the parent (parent should be position relative / fill). */
  floating?: boolean
  style?: ViewStyle
}

/**
 * Compact Daily Flow skip CTA — radiant teal like Yoga “Start session”.
 * Replaces the old Back / Next step dock across breathe, yoga, walk, meditate.
 */
export function ResetFlowNextButton({
  onPress,
  label = 'Next session',
  floating = false,
  style,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const lockUntil = useRef(0)

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        floating && [styles.floating, { bottom: Math.max(insets.bottom, 12) + 8, right: 16 }],
        style,
      ]}
      onPress={() => {
        const now = Date.now()
        if (now < lockUntil.current) {
          return
        }
        lockUntil.current = now + 650
        onPress()
      }}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <LinearGradient
        colors={[HomeStudioTheme.forest, HomeStudioTheme.leaf]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <Text style={styles.text}>{label}</Text>
        <Icon name="chevron-forward" size={15} color="#0B1411" />
      </LinearGradient>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 14,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#3F6F58',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.45,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 6px 22px rgba(30, 107, 87, 0.45)' },
      default: {},
    }),
  },
  floating: {
    position: 'absolute',
    zIndex: 20,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 14,
  },
  text: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#EEF3EE',
  },
})
