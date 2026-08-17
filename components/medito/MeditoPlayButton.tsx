import React from 'react'
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Props = {
  onPress: () => void
  size?: number
  accentColor?: string
  accessibilityLabel?: string
  /** When true, shows pause icon (for list rows that only navigate, keep false). */
  showPause?: boolean
}

const shadow = Platform.select({
  ios: {
    shadowColor: YogaTheme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  android: { elevation: 3 },
  default: {},
})

export const MeditoPlayButton: React.FC<Props> = ({
  onPress,
  size = 48,
  accentColor = HomeStudioTheme.leaf,
  accessibilityLabel = 'Play session',
  showPause = false,
}) => {
  const inner = Math.round(size * 0.58)
  const iconSize = Math.round(inner * 0.5)
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.btn,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: accentColor,
        },
      ]}
      accessibilityLabel={accessibilityLabel}
      activeOpacity={0.85}
    >
      <View style={[styles.playDot, { width: inner, height: inner, borderRadius: inner / 2 }]}>
        <Icon
          name={showPause ? 'pause' : 'play'}
          size={iconSize}
          color={HomeStudioTheme.forest}
          style={!showPause ? styles.playOffset : undefined}
        />
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  playDot: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playOffset: {
    marginLeft: 2,
  },
})
