import React from 'react'
import { StyleSheet, View } from 'react-native'
import { BreathHybridOrb } from './BreathHybridOrb'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'

type Props = {
  isPlaying: boolean
  children?: React.ReactNode
}

/** ~18s full orb cycle — calm motion for listen / meditation playback. */
const LISTEN_PASSIVE_CYCLE_MS = 9000

/** Passive hybrid orb for guided audio playback (breathe-style pulse when playing). */
export const ListenSessionStage: React.FC<Props> = ({ isPlaying, children }) => (
  <View style={styles.wrap}>
    <BreathHybridOrb
      isPlaying={isPlaying}
      passiveCycleMs={LISTEN_PASSIVE_CYCLE_MS}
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
