import React from 'react'
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import Theme from '../../../constants/theme'
import { VIEW, computeJoints, type Pose, type Pt } from './rig'

const C = Theme.color
const f = (n: number) => n.toFixed(1)
const P = (p: Pt) => `${f(p.x)} ${f(p.y)}`

/**
 * Evergreen Night figure: mint line on dark green with a soft glow (an under-stroke, no filters, so it renders
 * the same on web and native). The figure is drawn from joint positions only.
 */
export function PoseFigure({ pose, size }: { pose: Pose; size: number }) {
  const j = computeJoints(pose)
  const sw = size / VIEW.w
  const seat = pose.chair
  const seatY = pose.hipY + 9
  const limb = (a: Pt, b: Pt, c: Pt, w: number) => `M ${P(a)} L ${P(b)} L ${P(c)}`
  const arms = [limb(j.shoulderL, j.elbowL, j.wristL, 5), limb(j.shoulderR, j.elbowR, j.wristR, 5)]
  const legs = [limb(j.hipL, j.kneeL, j.ankleL, 7), limb(j.hipR, j.kneeR, j.ankleR, 7)]
  const torso =
    `M ${P(j.shoulderL)} Q ${f(j.c7.x)} ${f(j.c7.y - 4)} ${P(j.shoulderR)} ` +
    `L ${P(j.hipR)} Q ${f(j.hipC.x)} ${f(j.hipC.y + 7)} ${P(j.hipL)} Z`
  const tilt = (j.headTilt * Math.PI) / 180
  const faceX = j.head.x + Math.sin((pose.headYaw * Math.PI) / 180) * j.headR * 0.72
  const faceDx = Math.cos(tilt)
  const faceDy = Math.sin(tilt)
  const face = { a: { x: faceX - faceDx * 0, y: j.head.y + 2 } }
  return (
    <Svg width={VIEW.w * sw} height={VIEW.h * sw} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} testID="pose-figure">
      <Defs>
        <RadialGradient id="floor" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={C.accent} stopOpacity={0.22} />
          <Stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.accent} stopOpacity={0.2} />
          <Stop offset="1" stopColor={C.accentDeep} stopOpacity={0.16} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={120} cy={VIEW.ground + 2} rx={78} ry={9} fill="url(#floor)" />
      <Line x1={52} y1={VIEW.ground + 1} x2={188} y2={VIEW.ground + 1} stroke={C.hairline} strokeWidth={1} />
      {seat > 0.01 ? (
        <G opacity={seat * 0.9}>
          <Rect x={72} y={seatY} width={96} height={5} rx={2.5} fill={C.elevated} stroke={C.border} strokeWidth={1} />
          <Line x1={80} y1={seatY + 5} x2={80} y2={VIEW.ground} stroke={C.hairline} strokeWidth={2} strokeLinecap="round" />
          <Line x1={160} y1={seatY + 5} x2={160} y2={VIEW.ground} stroke={C.hairline} strokeWidth={2} strokeLinecap="round" />
          <Path d={`M 78 ${seatY} L 78 ${seatY - 74} Q 120 ${seatY - 80} 162 ${seatY - 74} L 162 ${seatY}`} fill="none" stroke={C.border} strokeWidth={2} strokeLinecap="round" />
        </G>
      ) : null}
      {/* glow underlay */}
      <G stroke={C.sphereGlow} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {[...legs, ...arms].map((d, i) => (
          <Path key={`g${i}`} d={d} strokeWidth={i < 2 ? 16 : 13} />
        ))}
        <Path d={torso} strokeWidth={10} />
        <Line x1={j.c7.x} y1={j.c7.y} x2={j.neck.x} y2={j.neck.y} strokeWidth={12} />
        <Circle cx={j.head.x} cy={j.head.y} r={j.headR} strokeWidth={10} />
      </G>
      {/* body */}
      <Path d={torso} fill="url(#body)" stroke={C.accent} strokeOpacity={0.85} strokeWidth={2} strokeLinejoin="round" />
      <G stroke={C.accent} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d={legs[0]} strokeWidth={6.5} />
        <Path d={legs[1]} strokeWidth={6.5} />
        <Path d={arms[0]} strokeWidth={4.6} />
        <Path d={arms[1]} strokeWidth={4.6} />
        <Line x1={j.c7.x} y1={j.c7.y} x2={j.neck.x} y2={j.neck.y} strokeWidth={4} />
      </G>
      <Line x1={j.ankleL.x} y1={j.ankleL.y} x2={j.ankleL.x - 11} y2={j.ankleL.y} stroke={C.accent} strokeWidth={4.5} strokeLinecap="round" />
      <Line x1={j.ankleR.x} y1={j.ankleR.y} x2={j.ankleR.x + 11} y2={j.ankleR.y} stroke={C.accent} strokeWidth={4.5} strokeLinecap="round" />
      <Circle cx={j.head.x} cy={j.head.y} r={j.headR} fill={C.surface} stroke={C.textPrimary} strokeOpacity={0.9} strokeWidth={2} />
      <Path
        d={`M ${f(face.a.x - faceDx * 3)} ${f(face.a.y - faceDy * 3)} L ${f(face.a.x + faceDx * 3)} ${f(face.a.y + faceDy * 3)}`}
        stroke={C.accent}
        strokeOpacity={0.6}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {[j.shoulderL, j.shoulderR, j.elbowL, j.elbowR, j.wristL, j.wristR, j.hipL, j.hipR, j.kneeL, j.kneeR, j.ankleL, j.ankleR].map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={i < 2 ? 3.4 : 2.8} fill={C.bg} stroke={C.textPrimary} strokeOpacity={0.85} strokeWidth={1.4} />
      ))}
    </Svg>
  )
}
