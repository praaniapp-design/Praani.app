import React from 'react'
import { TouchableOpacity, StyleSheet, Platform } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import YogaTheme from '../../constants/YogaTheme'
import Colors from '../../constants/Colors'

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
  accentColor = Colors.light.primary,
  accessibilityLabel = 'Play session',
  showPause = false,
}) => {
  const iconSize = Math.round(size * 0.55)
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
      <MaterialIcons
        name={showPause ? 'pause' : 'play-arrow'}
        size={iconSize}
        color="#fff"
        style={!showPause ? styles.playOffset : undefined}
      />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  playOffset: {
    marginLeft: 2,
  },
})
