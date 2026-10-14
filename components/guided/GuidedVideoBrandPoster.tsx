import React from 'react'
import { StyleSheet, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'

type Props = {
  visible: boolean
}

/**
 * Praani channel ident — covers the player on start and pause,
 * the way a YouTube channel bumper holds the frame before the film.
 */
export function GuidedVideoBrandPoster({ visible }: Props): React.ReactElement | null {
  if (!visible) {
    return null
  }

  return <View style={styles.wrap} pointerEvents="none" />
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 6,
    backgroundColor: GuidedSessionTheme.scrimStrong,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 22,
    paddingBottom: 112,
  },
})
