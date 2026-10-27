/**
 * Home v3 glyphs + illustrations. All colour comes from Theme.color (Evergreen Night), nothing new.
 * Decorative: hidden from assistive tech, the parent control carries the label.
 */
import React from 'react'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import Theme from '../../../constants/theme'

const C = Theme.color
const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no' as const }

export type GlyphName =
  | 'clock'
  | 'swap'
  | 'calendar'
  | 'call'
  | 'sunset'
  | 'home'
  | 'sun'
  | 'sunrise'
  | 'moon'
  | 'spark'
  | 'chevron'

/** 24px line glyphs, 1.7 stroke, rounded. */
export function Glyph({
  name,
  size = 22,
  color = C.accent,
}: {
  name: GlyphName
  size?: number
  color?: string
}) {
  const p = {
    stroke: color,
    strokeWidth: 1.7,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  let body: React.ReactNode
  switch (name) {
    case 'clock':
      body = (
        <>
          <Circle cx={12} cy={12} r={8.5} {...p} />
          <Path d="M12 7.6V12l3 2" {...p} />
        </>
      )
      break
    case 'swap':
      body = (
        <>
          <Path d="M4.5 8.5h14M15.5 5l3.5 3.5-3.5 3.5" {...p} />
          <Path d="M19.5 15.5h-14M8.5 12l-3.5 3.5L8.5 19" {...p} />
        </>
      )
      break
    case 'calendar':
      body = (
        <>
          <Rect x={4} y={5.5} width={16} height={14.5} rx={3.5} {...p} />
          <Path d="M4 10.5h16M8 3.8v3M16 3.8v3M8.7 15.2l2.3 2.3 4.3-4.6" {...p} />
        </>
      )
      break
    case 'call':
      body = (
        <Path
          d="M20.5 16.3v2.4a1.9 1.9 0 0 1-2.1 1.9 17.2 17.2 0 0 1-7.5-2.7 17 17 0 0 1-5.2-5.2A17.2 17.2 0 0 1 3 4.6 1.9 1.9 0 0 1 4.9 2.5h2.4a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1 1a15.2 15.2 0 0 0 5.2 5.2l1-1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.6 1.9z"
          transform="translate(0.5 0.5)"
          {...p}
        />
      )
      break
    case 'sunset':
      body = (
        <>
          <Path d="M3.5 17h17M7.5 17a4.5 4.5 0 0 1 9 0" {...p} />
          <Path d="M12 6.2v2.6M5.4 9.4l1.8 1.8M18.6 9.4l-1.8 1.8M8.5 20.3h7" {...p} />
        </>
      )
      break
    case 'home':
      body = (
        <>
          <Path d="M3.8 11.4 12 4.8l8.2 6.6" {...p} />
          <Path d="M6.2 9.9V19.2h11.6V9.9M10 19.2v-5h4v5" {...p} />
        </>
      )
      break
    case 'sun':
      body = (
        <>
          <Circle cx={12} cy={12} r={4} {...p} />
          <Path
            d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6"
            {...p}
          />
        </>
      )
      break
    case 'sunrise':
      body = (
        <>
          <Path d="M3.5 17.5h17M7.5 17.5a4.5 4.5 0 0 1 9 0" {...p} />
          <Path d="M12 5.5v3M5.4 9l1.8 1.8M18.6 9l-1.8 1.8M9 5.5 12 3l3 2.5" {...p} />
        </>
      )
      break
    case 'moon':
      body = <Path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" {...p} />
      break
    case 'spark':
      body = (
        <>
          <Path
            d="M10.5 4.5c.5 3.6 2.4 5.5 6 6-3.6.5-5.5 2.4-6 6-.5-3.6-2.4-5.5-6-6 3.6-.5 5.5-2.4 6-6z"
            {...p}
          />
          <Path
            d="M18 15.5c.2 1.4 1 2.1 2.3 2.3-1.3.2-2.1.9-2.3 2.3-.2-1.4-1-2.1-2.3-2.3 1.3-.2 2.1-.9 2.3-2.3z"
            {...p}
          />
        </>
      )
      break
    default:
      body = <Path d="m9.5 6 6 6-6 6" {...p} />
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...hidden}>
      {body}
    </Svg>
  )
}

export type TimeGlyph = 'sunrise' | 'sun' | 'sunset' | 'moon'
export function timeGlyphFor(hour: number): TimeGlyph {
  if (hour >= 5 && hour < 11) return 'sunrise'
  if (hour >= 11 && hour < 16) return 'sun'
  if (hour >= 16 && hour < 21) return 'sunset'
  return 'moon'
}

/** Soft concentric rings: the hero's quiet "breath" motif. */
export function HeroRings({ size = 190 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" {...hidden}>
      <Defs>
        <RadialGradient id="hr-core" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={C.accent} stopOpacity={0.34} />
          <Stop offset="0.55" stopColor={C.accent} stopOpacity={0.1} />
          <Stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={100} cy={100} r={100} fill="url(#hr-core)" />
      <Circle
        cx={100}
        cy={100}
        r={74}
        fill="none"
        stroke={C.accent}
        strokeOpacity={0.14}
        strokeWidth={1}
      />
      <Circle
        cx={100}
        cy={100}
        r={54}
        fill="none"
        stroke={C.accent}
        strokeOpacity={0.2}
        strokeWidth={1}
      />
      <Circle
        cx={100}
        cy={100}
        r={34}
        fill="none"
        stroke={C.accent}
        strokeOpacity={0.3}
        strokeWidth={1}
      />
      <Circle cx={100} cy={100} r={5} fill={C.accent} fillOpacity={0.7} />
    </Svg>
  )
}

/** Practice art, 80x80 tiles. */
export function PracticeArt({
  kind,
  size = 80,
}: {
  kind: 'breathe' | 'yoga' | 'walk'
  size?: number
}) {
  const id = `pa-${kind}`
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" {...hidden}>
      <Defs>
        <LinearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={C.elevated} />
          <Stop offset="1" stopColor={C.bgAlt} />
        </LinearGradient>
        <RadialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <Stop
            offset="0"
            stopColor={kind === 'walk' ? C.warm : C.accent}
            stopOpacity={kind === 'walk' ? 0.55 : 0.4}
          />
          <Stop offset="1" stopColor={kind === 'walk' ? C.warm : C.accent} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${id}-hill`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.accentDeep} stopOpacity={0.95} />
          <Stop offset="1" stopColor={C.bgAlt} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <ClipPath id={`${id}-clip`}>
        <Rect width={80} height={80} rx={22} />
      </ClipPath>
      <Rect width={80} height={80} rx={22} fill={`url(#${id}-bg)`} />
      <G clipPath={`url(#${id}-clip)`}>
        {kind === 'breathe' ? (
          <G>
            <Circle cx={40} cy={40} r={38} fill={`url(#${id}-glow)`} />
            <Circle
              cx={40}
              cy={40}
              r={31}
              fill="none"
              stroke={C.accent}
              strokeOpacity={0.16}
              strokeWidth={1.2}
            />
            <Circle
              cx={40}
              cy={40}
              r={23}
              fill="none"
              stroke={C.accent}
              strokeOpacity={0.3}
              strokeWidth={1.2}
            />
            <Circle
              cx={40}
              cy={40}
              r={15}
              fill={C.accent}
              fillOpacity={0.16}
              stroke={C.accent}
              strokeOpacity={0.6}
              strokeWidth={1.4}
            />
            <Circle cx={40} cy={40} r={7} fill={C.accent} />
          </G>
        ) : null}
        {kind === 'yoga' ? (
          <G>
            <Circle cx={40} cy={44} r={30} fill={`url(#${id}-glow)`} />
            {/* seated desk stretch: arms reaching up, legs folded */}
            <Path
              d="M36.5 36C27 32 27 18.5 33 8M43.5 36C53 32 53 18.5 47 8"
              fill="none"
              stroke={C.accent}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            <Circle cx={40} cy={21.5} r={5.8} fill={C.accent} />
            <Path d="M31.5 55C31 42 33.5 33 40 33S49 42 48.5 55z" fill={C.accent} />
            <Path
              d="M17 60.5C17 53.5 30 52 40 54.5 50 52 63 53.5 63 60.5 63 65 52 67 40 65.5 28 67 17 65 17 60.5z"
              fill={C.accent}
              fillOpacity={0.5}
              stroke={C.accent}
              strokeOpacity={0.9}
              strokeWidth={1.4}
              strokeLinejoin="round"
            />
          </G>
        ) : null}
        {kind === 'walk' ? (
          <G>
            <Circle cx={55} cy={27} r={22} fill={`url(#${id}-glow)`} />
            <Circle cx={55} cy={27} r={7.5} fill={C.warm} />
            <Path d="M0 60C14 50 26 52 38 57 52 63 66 55 80 49V80H0z" fill={`url(#${id}-hill)`} />
            <Path
              d="M0 69C16 61 30 66 44 70 58 74 70 70 80 65V80H0z"
              fill={C.accentDeep}
              fillOpacity={0.55}
            />
            <Path
              d="M17 76C27 66 37 62 46 56S60 48 64 44"
              fill="none"
              stroke={C.textPrimary}
              strokeOpacity={0.7}
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray="1 5.5"
            />
          </G>
        ) : null}
      </G>
      <Rect
        x={0.5}
        y={0.5}
        width={79}
        height={79}
        rx={21.5}
        fill="none"
        stroke={C.accent}
        strokeOpacity={0.16}
      />
    </Svg>
  )
}
