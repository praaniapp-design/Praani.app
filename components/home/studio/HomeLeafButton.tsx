import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  label: string
  onPress: () => void
  accessibilityLabel?: string
  /** Hide the play mark (e.g. Add, Next). */
  showPlay?: boolean
  fullWidth?: boolean
  disabled?: boolean
}

/** Leaf-green pill CTA — matches Daily Flow / Watch buttons. */
export function HomeLeafButton({
  label,
  onPress,
  accessibilityLabel,
  showPlay = true,
  fullWidth = false,
  disabled = false,
}: Props): React.ReactElement {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.wrap, fullWidth && styles.wrapFull, disabled && styles.wrapDisabled]}
    >
      <LinearGradient
        colors={HomeStudioTheme.playGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.btn, fullWidth && styles.btnFull]}
      >
        {showPlay ? (
          <View style={styles.playDot}>
            <Icon name="play" size={11} color={HomeStudioTheme.forest} />
          </View>
        ) : null}
        <Text style={styles.text}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    borderRadius: 22,
    overflow: 'hidden',
  },
  wrapFull: {
    alignSelf: 'stretch',
  },
  wrapDisabled: {
    opacity: 0.45,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    paddingRight: 18,
  },
  btnFull: {
    paddingVertical: 16,
  },
  playDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  text: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
})
