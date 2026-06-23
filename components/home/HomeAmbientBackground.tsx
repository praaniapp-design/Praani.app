import React, { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import type { DayPhase } from '../../utils/homeTheme'
import { DAY_PHASE_TINT } from '../../utils/homeTheme'
import AppTheme from '../../constants/AppTheme'

type Props = {
  phase: DayPhase
  stressAdaptive?: boolean
}

/** Soft time-of-day gradient — no hero photography. */
export function HomeAmbientBackground({ phase, stressAdaptive }: Props): React.ReactElement {
  const tint = useMemo(() => {
    if (stressAdaptive) {
      return 'rgba(28, 25, 23, 0.14)'
    }
    return DAY_PHASE_TINT[phase]
  }, [phase, stressAdaptive])

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.base, { backgroundColor: AppTheme.hub.appBackground }]} />
      <View style={[styles.tint, { backgroundColor: tint }]} />
      {stressAdaptive ? <View style={styles.stressVeil} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  base: { ...StyleSheet.absoluteFillObject },
  tint: { ...StyleSheet.absoluteFillObject },
  stressVeil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(28, 25, 23, 0.06)',
  },
})
