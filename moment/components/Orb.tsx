import React from 'react'
import { View, type ViewStyle } from 'react-native'
import { Sphere } from '../../components/ds'
import type { Palette } from '../theme/tokens'

type Props = {
  palette?: Palette
  size?: number
  dim?: boolean
  night?: boolean
  session?: boolean
  flare?: boolean
  style?: ViewStyle
}

/** Moment orb = the shared ds Sphere, so every screen shows the same Evergreen Night sphere. */
export function Orb({ size = 262, dim, session, style }: Props) {
  const d = Math.round(size * (session ? 0.5 : 0.68))
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: dim ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Sphere size={d} />
    </View>
  )
}
