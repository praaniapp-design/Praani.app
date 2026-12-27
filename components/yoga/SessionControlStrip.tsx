import React from 'react'
import { View, StyleSheet } from 'react-native'
import { PoseCountdownRing } from './PoseCountdownRing'
import { SessionTransportControls, SessionTransportControlsProps } from './SessionTransportControls'
import YogaTheme from '../../constants/night/YogaTheme'

export interface SessionControlStripProps extends SessionTransportControlsProps {
  progress: number
  timeRemaining: number
  isResting: boolean
  restTimeRemaining: number
  isSideSwitch: boolean
  sideSwitchRemaining: number
  ringSize: number
  variant?: 'hub' | 'session'
}

export const SessionControlStrip: React.FC<SessionControlStripProps> = ({
  progress,
  timeRemaining,
  isResting,
  restTimeRemaining,
  isSideSwitch,
  sideSwitchRemaining,
  ringSize,
  accentColor,
  variant = 'hub',
  ...transportProps
}) => (
  <View style={[styles.strip, variant === 'session' && styles.stripSession]}>
    <PoseCountdownRing
      progress={progress}
      timeRemaining={timeRemaining}
      isResting={isResting}
      restTimeRemaining={restTimeRemaining}
      isSideSwitch={isSideSwitch}
      sideSwitchRemaining={sideSwitchRemaining}
      color={accentColor}
      size={ringSize}
      variant={variant}
    />
    <SessionTransportControls
      accentColor={accentColor}
      frosted={variant === 'session'}
      {...transportProps}
    />
  </View>
)

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: YogaTheme.spacing.sm,
    paddingBottom: 0,
    gap: YogaTheme.spacing.sm,
  },
  stripSession: {
    gap: 14,
    paddingTop: 8,
  },
})
