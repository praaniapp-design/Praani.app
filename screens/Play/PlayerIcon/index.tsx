import * as React from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { useThemeColor } from '../../../components/Themed'
import { Icon } from '../../../components/ui/Icon'

type IconName = 'replay-10' | 'pause-circle-filled' | 'play-circle-filled' | 'forward-10'

function PlayerIcon(props: { name: IconName; color?: string; size?: number; onPress: () => void }) {
  const { name, color, onPress } = props
  const primary = color ?? useThemeColor({}, 'primary')
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.pressable}>
      <Icon
        name={name}
        size={name.includes('10') ? 30 : 50}
        color={primary}
        style={styles.playerIcon}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pressable: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerIcon: {
    marginBottom: -3,
  },
})

export default PlayerIcon
