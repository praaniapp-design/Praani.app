/**
 * Shared Moment-continuity atmosphere for welcome / gate screens.
 * Soft cream wash + grain + optional dim orb — gate only (never on Home).
 */
import React, { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { Atmosphere } from '../../moment/components/Atmosphere'
import { Orb } from '../../moment/components/Orb'
import { injectMomentCss } from '../../moment/css/injectMomentCss'
import { resolvePalette, type TimeBand } from '../../moment/theme/tokens'

const GATE_BAND: TimeBand = 'dawn'
const palette = resolvePalette(GATE_BAND, false)

type Props = {
  /** Soft orb behind content. Off by default: it collided with the brand mark on phones. */
  showOrb?: boolean
  children?: React.ReactNode
}

export function WelcomeAtmosphere({ showOrb = false, children }: Props): React.ReactElement {
  useEffect(() => {
    injectMomentCss()
  }, [])

  return (
    <View style={styles.root}>
      <Atmosphere palette={palette} band={GATE_BAND} />
      {showOrb ? (
        <View pointerEvents="none" style={styles.orbStage}>
          <Orb palette={palette} size={280} dim />
        </View>
      ) : null}
      {children}
    </View>
  )
}

export const welcomeGatePalette = palette

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.bg1,
  },
  orbStage: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: '18%',
    opacity: 0.55,
  },
})
