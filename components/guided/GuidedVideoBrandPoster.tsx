import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { PraaniLogo } from '../brand/PraaniLogo'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'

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

  return (
    <View style={styles.wrap} pointerEvents="none">
      <View style={styles.ident}>
        <PraaniLogo size={72} />
        <Text style={styles.kicker}>GUIDED STUDIO</Text>
      </View>
    </View>
  )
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
  ident: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingTop: 6,
    overflow: 'visible',
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 2.4,
    color: GuidedSessionTheme.leaf,
    marginTop: 2,
  },
})
