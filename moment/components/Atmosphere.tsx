import React, { useMemo } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { isDarkPalette, type Palette, type TimeBand } from '../theme/tokens'
import { WebDiv } from './WebDiv'

type Props = {
  palette: Palette
  band: TimeBand
}

const STAR_SEED = [
  [8, 12],
  [22, 28],
  [35, 8],
  [48, 40],
  [62, 18],
  [75, 55],
  [88, 22],
  [12, 68],
  [28, 82],
  [42, 60],
  [55, 78],
  [70, 70],
  [85, 88],
  [18, 45],
  [33, 35],
  [60, 48],
  [78, 38],
  [5, 90],
  [95, 10],
  [50, 15],
  [40, 92],
  [15, 25],
  [65, 5],
  [90, 60],
  [25, 50],
  [45, 72],
  [72, 85],
  [58, 30],
  [10, 55],
  [80, 15],
  [30, 10],
  [92, 45],
  [38, 20],
  [68, 62],
]

export function Atmosphere({ palette, band }: Props) {
  // Studio green stays light — only paint stars on truly dark skies
  const nightSky = band === 'night' && isDarkPalette(palette)
  const stars = useMemo(() => STAR_SEED, [])

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <WebDiv
        className={Platform.OS === 'web' ? 'praani-wash' : undefined}
        style={[StyleSheet.absoluteFillObject, { backgroundColor: palette.bg1 }]}
      />
      <WebDiv
        className={Platform.OS === 'web' ? 'praani-wash' : undefined}
        style={[
          styles.wash,
          Platform.OS === 'web'
            ? ({
                backgroundImage: `radial-gradient(90% 52% at 50% 24%, ${palette.bg2} 0%, transparent 72%)`,
                backgroundColor: 'transparent',
              } as object)
            : { backgroundColor: palette.bg2, opacity: 0.85 },
        ]}
      />
      {nightSky
        ? stars.map(([l, t], i) => (
            <View
              key={i}
              style={[
                styles.star,
                {
                  left: `${l}%`,
                  top: `${(t as number) * 0.55}%`,
                  opacity: 0.12 + (i % 5) * 0.14,
                  width: 1 + (i % 3),
                  height: 1 + (i % 3),
                  // @ts-expect-error web
                  animation:
                    Platform.OS === 'web'
                      ? `praani-twinkle ${3.5 + (i % 4)}s ease-in-out ${-(i % 6)}s infinite`
                      : undefined,
                },
              ]}
            />
          ))
        : null}
      <View
        style={[
          styles.grain,
          {
            opacity: nightSky ? 0.55 : 0.28,
            ...(Platform.OS === 'web'
              ? ({
                  backgroundImage:
                    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
                  backgroundRepeat: 'repeat',
                  backgroundSize: '180px 180px',
                } as object)
              : null),
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wash: {
    ...StyleSheet.absoluteFillObject,
  },
  star: {
    position: 'absolute',
    borderRadius: 99,
    backgroundColor: '#14231D',
  },
  grain: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
})
