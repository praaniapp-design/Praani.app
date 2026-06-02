import React from 'react'
import { StyleSheet, View } from 'react-native'
import { BreathHybridOrb } from './BreathHybridOrb'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'

type Props = {
  isPlaying: boolean
  children?: React.ReactNode
}

/** Passive hybrid orb for guided audio playback (breathe-style pulse when playing). */
export const ListenSessionStage: React.FC<Props> = ({ isPlaying, children }) => (
  <View style={styles.wrap}>
    <BreathHybridOrb
      isPlaying={isPlaying}
      orbColor={ListenSessionTheme.orbColor}
      glowColor={ListenSessionTheme.orbGlow}
      rippleColor={ListenSessionTheme.rippleColor}
      petalColor={ListenSessionTheme.petalColor}
    >
      {children}
    </BreathHybridOrb>
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
