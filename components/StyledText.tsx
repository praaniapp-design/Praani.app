import * as React from 'react'

import { HomeFonts } from '../constants/HomeTypography'
import { Text, TextProps } from './Themed'

export function MonoText(props: TextProps) {
  return (
    <Text testID="mono-text" {...props} style={[props.style, { fontFamily: HomeFonts.regular }]} />
  )
}
