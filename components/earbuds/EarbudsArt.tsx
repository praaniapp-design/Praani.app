/** Praani earbuds — vector product render (forest case, two buds, soft studio light). No photo asset needed. */
import React from 'react'
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

export function EarbudsArt({ size = 220 }: { size?: number }) {
  const h = size * 0.78
  return (
    <Svg
      width={size}
      height={h}
      viewBox="0 0 260 203"
      accessibilityLabel="Praani earbuds in their case"
    >
      <Defs>
        <RadialGradient id="halo" cx="50%" cy="58%" r="55%">
          <Stop offset="0" stopColor="#9FD0B0" stopOpacity={0.32} />
          <Stop offset="1" stopColor="#9FD0B0" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="case" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2E5E4E" />
          <Stop offset="0.55" stopColor="#1F4C3F" />
          <Stop offset="1" stopColor="#0E2A21" />
        </LinearGradient>
        <LinearGradient id="lid" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3D7562" />
          <Stop offset="1" stopColor="#24503F" />
        </LinearGradient>
        <LinearGradient id="bud" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F7FBF5" />
          <Stop offset="0.6" stopColor="#DCE9DE" />
          <Stop offset="1" stopColor="#B8CDBE" />
        </LinearGradient>
        <LinearGradient id="tip" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#6FA285" />
          <Stop offset="1" stopColor="#2E5E4E" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={130} cy={118} rx={128} ry={90} fill="url(#halo)" />
      <Ellipse cx={130} cy={186} rx={78} ry={9} fill="#000" opacity={0.28} />
      {/* case */}
      <Rect x={62} y={98} width={136} height={86} rx={40} fill="url(#case)" />
      <Path d="M62 128c0-20 18-34 40-34h56c22 0 40 14 40 34v2H62z" fill="url(#lid)" />
      <Rect x={62} y={128} width={136} height={2.2} fill="#0B1612" opacity={0.5} />
      <Rect x={76} y={104} width={108} height={7} rx={3.5} fill="#FFFFFF" opacity={0.12} />
      <Ellipse cx={130} cy={160} rx={3.2} ry={3.2} fill="#9FD0B0" opacity={0.9} />
      {/* left bud */}
      <G transform="translate(70 34) rotate(-14 30 30)">
        <Path
          d="M14 30c0-14 10-24 23-24s21 10 21 22c0 10-6 17-14 19l-3 30c-.5 5-4 8-8.5 8s-8-3.5-8-8V52C17 48 14 40 14 30z"
          fill="url(#bud)"
        />
        <Ellipse cx={22} cy={30} rx={9} ry={10} fill="url(#tip)" />
        <Path
          d="M30 10c8-2 16 2 19 9"
          stroke="#FFFFFF"
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
          opacity={0.8}
        />
      </G>
      {/* right bud */}
      <G transform="translate(140 30) rotate(16 30 30)">
        <Path
          d="M46 30c0-14-10-24-23-24S2 16 2 28c0 10 6 17 14 19l3 30c.5 5 4 8 8.5 8s8-3.5 8-8V52C43 48 46 40 46 30z"
          fill="url(#bud)"
        />
        <Ellipse cx={38} cy={30} rx={9} ry={10} fill="url(#tip)" />
        <Path
          d="M11 13c5-5 14-6 20-3"
          stroke="#FFFFFF"
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
          opacity={0.8}
        />
      </G>
    </Svg>
  )
}
