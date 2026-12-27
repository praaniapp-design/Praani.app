/** Countdown ring with a soft glow, used by Focus blocks and the wind-down timer. */
import React from 'react'
import { View } from 'react-native'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { Text } from '../../../components/ds'
import { usePalette } from '../../../components/ds/tone'

export function Ring({
  frac,
  label,
  sub,
  size = 260,
  tone = 'accent',
}: {
  frac: number
  label: string
  sub?: string
  size?: number
  tone?: 'accent' | 'warm'
}) {
  const C = usePalette()
  const r = size / 2 - 14
  const circ = 2 * Math.PI * r
  const col = tone === 'warm' ? C.warm : C.accent
  return (
    <View
      style={{
        width: size,
        height: size,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id="rg" cx="50%" cy="50%" r="50%">
            <Stop offset="0.55" stopColor={col} stopOpacity="0.10" />
            <Stop offset="1" stopColor={col} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#rg)" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.hairline} strokeWidth={6} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={col}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - Math.max(0, Math.min(1, frac)))}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text variant="price" style={{ fontSize: 52, lineHeight: 58 }}>
        {label}
      </Text>
      {sub ? (
        <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
          {sub}
        </Text>
      ) : null}
    </View>
  )
}

export function mmss(sec: number): string {
  const s = Math.max(0, Math.ceil(sec))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
