import React from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { PraaniWordmark } from '../brand/PraaniWordmark'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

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
        <Image
          source={require('../../assets/images/icon.png')}
          style={styles.mark}
          accessibilityIgnoresInvertColors
        />
        <PraaniWordmark serif fontSize={34} color={HomeStudioTheme.cream} />
        <Text style={styles.kicker}>GUIDED STUDIO</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 6,
    backgroundColor: '#000000',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 22,
    paddingBottom: 112,
  },
  ident: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 6,
    overflow: 'visible',
  },
  mark: {
    width: 56,
    height: 56,
    borderRadius: 14,
    marginBottom: 2,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 2.4,
    color: GuidedSessionTheme.leaf,
    marginTop: 2,
  },
})
