import React from 'react'
import { Platform, StyleSheet, TouchableOpacity } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Props = {
  onPress: () => void
  size?: number
  accentColor?: string
  accessibilityLabel?: string
  /** When true, shows pause icon (for list rows that only navigate, keep false). */
  showPause?: boolean
}

const PLAY_FILL = '#4D8273'

const shadow = Platform.select({
  ios: {
    shadowColor: PraaniTheme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  android: { elevation: 2 },
  default: {},
})

export const MeditoPlayButton: React.FC<Props> = ({
  onPress,
  size = 48,
  accentColor = PLAY_FILL,
  accessibilityLabel = 'Play session',
  showPause = false,
}) => {
  const iconSize = Math.round(size * 0.38)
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
      activeOpacity={0.88}
    >
      <Icon
        name={showPause ? 'pause' : 'play'}
        size={iconSize}
        color="#FFFFFF"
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
