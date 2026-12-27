import React from 'react'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import Theme from '../../../constants/night/theme'
import { FRAME, LEN, VIEW, computeJoints, type Focus, type Joints, type Pose, type Pt } from './rig'

const C = Theme.color
// Body tones, all inside the Evergreen Night greens (lit from the upper left).
const LIGHT = '#B4E3C6'
const MID = '#6FB08C'
const DEEP = '#2F5C49'
const SHADE = '#18382D'
const f = (n: number) => n.toFixed(1)
const P = (p: Pt) => `${f(p.x)} ${f(p.y)}`

export type FigureGuide = {
  focus: Focus
  ghost: Pose
  /** 0..1 progress of the move into the pose. */ moveT: number
  /** 0..1 breath-in progress (0 = empty, 1 = full). */ pulse: number
}

/** Tapered, filled limb between two joints (capsule with different end radii) plus a rim-light line on the lit side. */
function Limb({
  a,
  b,
  ra,
  rb,
  fill = 'url(#skin)',
}: {
  a: Pt
  b: Pt
  ra: number
  rb: number
  fill?: string
}) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const d = Math.max(0.001, Math.hypot(dx, dy))
  const n = { x: -dy / d, y: dx / d }
  const lit = n.x < 0 || (Math.abs(n.x) < 0.05 && n.y < 0) ? 1 : -1
  const a1 = { x: a.x + n.x * ra, y: a.y + n.y * ra }
  const a2 = { x: a.x - n.x * ra, y: a.y - n.y * ra }
  const b1 = { x: b.x + n.x * rb, y: b.y + n.y * rb }
  const b2 = { x: b.x - n.x * rb, y: b.y - n.y * rb }
  const la = lit === 1 ? a1 : a2
  const lb = lit === 1 ? b1 : b2
  return (
    <G>
      <Path d={`M ${P(a1)} L ${P(b1)} L ${P(b2)} L ${P(a2)} Z`} fill={fill} />
      <Circle cx={a.x} cy={a.y} r={ra} fill={fill} />
      <Circle cx={b.x} cy={b.y} r={rb} fill={fill} />
      <Line
        x1={la.x}
        y1={la.y}
        x2={lb.x}
        y2={lb.y}
        stroke={LIGHT}
        strokeOpacity={0.5}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </G>
  )
}

function Hand({ elbow, wrist }: { elbow: Pt; wrist: Pt }) {
  const dx = wrist.x - elbow.x
  const dy = wrist.y - elbow.y
  const d = Math.max(0.001, Math.hypot(dx, dy))
  const c = { x: wrist.x + (dx / d) * 6, y: wrist.y + (dy / d) * 6 }
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI - 90
  return (
    <Ellipse
      cx={c.x}
      cy={c.y}
      rx={4.6}
      ry={7}
      fill="url(#skin)"
      transform={`rotate(${f(ang)} ${f(c.x)} ${f(c.y)})`}
    />
  )
}

function Foot({ ankle, side }: { ankle: Pt; side: 1 | -1 }) {
  return (
    <G>
      <Ellipse cx={ankle.x + side * 6} cy={ankle.y + 2} rx={13} ry={5.6} fill={SHADE} />
      <Ellipse cx={ankle.x + side * 6} cy={ankle.y + 0.6} rx={12} ry={4} fill={DEEP} />
      <Line
        x1={ankle.x + side * 1}
        y1={ankle.y - 1}
        x2={ankle.x + side * 14}
        y2={ankle.y - 1}
        stroke={LIGHT}
        strokeOpacity={0.35}
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </G>
  )
}

function torsoPath(j: Joints): string {
  const sL = j.shoulderL
  const sR = j.shoulderR
  const waist = { x: j.hipC.x + (j.c7.x - j.hipC.x) * 0.4, y: j.hipC.y + (j.c7.y - j.hipC.y) * 0.4 }
  const sw = (sR.x - sL.x) / 2
  const hw = (j.hipR.x - j.hipL.x) / 2
  const wh = Math.max(9, Math.min(sw, hw) * 0.92)
  const wL = { x: waist.x - wh, y: waist.y }
  const wR = { x: waist.x + wh, y: waist.y }
  const hL = { x: j.hipL.x - 3, y: j.hipL.y + 6 }
  const hR = { x: j.hipR.x + 3, y: j.hipR.y + 6 }
  const ctl = (w: Pt, s: Pt, h: Pt): string =>
    `${f(2 * w.x - (s.x + h.x) / 2)} ${f(2 * w.y - (s.y + h.y) / 2)}`
  return (
    `M ${P(sL)} Q ${f(j.c7.x)} ${f(j.c7.y - 5)} ${P(sR)} ` +
    `Q ${ctl(wR, sR, hR)} ${P(hR)} Q ${f(j.hipC.x)} ${f(j.hipC.y + 12)} ${P(hL)} ` +
    `Q ${ctl(wL, sL, hL)} ${P(sL)} Z`
  )
}

function Ghost({ pose, opacity }: { pose: Pose; opacity: number }) {
  const g = computeJoints(pose)
  const d = [
    `M ${P(g.shoulderL)} L ${P(g.elbowL)} L ${P(g.wristL)}`,
    `M ${P(g.shoulderR)} L ${P(g.elbowR)} L ${P(g.wristR)}`,
    `M ${P(g.hipL)} L ${P(g.kneeL)} L ${P(g.ankleL)}`,
    `M ${P(g.hipR)} L ${P(g.kneeR)} L ${P(g.ankleR)}`,
    `M ${P(g.c7)} L ${P(g.hipC)}`,
    `M ${P(g.shoulderL)} L ${P(g.shoulderR)}`,
  ]
  return (
    <G
      opacity={opacity}
      stroke={C.accent}
      strokeWidth={2.4}
      strokeDasharray="1 6"
      strokeLinecap="round"
      fill="none"
    >
      {d.map((x, i) => (
        <Path key={i} d={x} />
      ))}
      <Circle cx={g.head.x} cy={g.head.y} r={g.headR} />
    </G>
  )
}

function arrowPoints(g0: Pt, g1: Pt): { path: string; head: string } | null {
  const dx = g1.x - g0.x
  const dy = g1.y - g0.y
  const len = Math.hypot(dx, dy)
  if (len < 10) {
    return null
  }
  const mx = (g0.x + g1.x) / 2 - (dy / len) * len * 0.22
  const my = (g0.y + g1.y) / 2 + (dx / len) * len * 0.22
  const ang = Math.atan2(g1.y - my, g1.x - mx)
  const a = (o: number): string =>
    `${f(g1.x - Math.cos(ang + o) * 10)} ${f(g1.y - Math.sin(ang + o) * 10)}`
  return {
    path: `M ${P(g0)} Q ${f(mx)} ${f(my)} ${P(g1)}`,
    head: `M ${a(0.5)} L ${P(g1)} L ${a(-0.5)}`,
  }
}

/**
 * Volumetric Evergreen Night figure: tapered filled limbs, shaded torso, head, hands and feet, rim light on the
 * lit side, floor shadow, solid chair, parallax glow. Drawn from joint positions only; no filters, so web and
 * native render the same. Draw order handles overlap: during a twist the far arm passes behind the chest.
 */
export function PoseFigure({
  pose,
  width,
  guide,
}: {
  pose: Pose
  width: number
  guide?: FigureGuide
}) {
  const j = computeJoints(pose)
  const sc = width / FRAME.w
  const height = FRAME.h * sc
  const gj = guide ? computeJoints(guide.ghost) : null
  const pick = (k: Focus['arrow'], jj: Joints): Pt =>
    k === 'head'
      ? jj.head
      : k === 'wristL'
      ? jj.wristL
      : k === 'wristR'
      ? jj.wristR
      : { x: (jj.wristL.x + jj.wristR.x) / 2, y: (jj.wristL.y + jj.wristR.y) / 2 }
  const arrow =
    guide && gj ? arrowPoints(pick(guide.focus.arrow, gj), pick(guide.focus.arrow, j)) : null
  const chest = {
    x: (j.shoulderL.x + j.shoulderR.x + j.hipL.x + j.hipR.x) / 4,
    y: (j.shoulderL.y + j.hipL.y) / 2,
  }
  const ring: { x: number; y: number; r: number } | null = guide
    ? guide.focus.ring === 'head'
      ? { x: j.head.x, y: j.head.y, r: j.headR + 14 }
      : guide.focus.ring === 'chest'
      ? { x: chest.x, y: chest.y, r: 34 }
      : null
    : null
  const moving = guide ? 1 - guide.moveT : 0
  const seat = pose.chair
  const seatY = VIEW.ground - LEN.shin - 22
  // far arm goes behind the chest when the torso is turned
  const farR = pose.yaw > 12
  const farL = pose.yaw < -12
  const par = (pose.hipX - 120 + (j.head.x - 120)) * 0.35
  const sternumX =
    j.c7.x +
    (Math.sin((pose.yaw * Math.PI) / 180) * (j.shoulderR.x - j.shoulderL.x) * 0.5 * 0.9) /
      Math.max(0.3, Math.cos((pose.yaw * Math.PI) / 180))
  const faceOff = Math.sin((pose.headYaw * Math.PI) / 180) * j.headR * 0.62
  const upperR = [8.4, 6.4] as const
  const foreR = [6.2, 4.6] as const
  const armL = (
    <G>
      <Limb a={j.shoulderL} b={j.elbowL} ra={upperR[0]} rb={upperR[1]} />
      <Limb a={j.elbowL} b={j.wristL} ra={foreR[0]} rb={foreR[1]} />
      <Hand elbow={j.elbowL} wrist={j.wristL} />
    </G>
  )
  const armR = (
    <G>
      <Limb a={j.shoulderR} b={j.elbowR} ra={upperR[0]} rb={upperR[1]} />
      <Limb a={j.elbowR} b={j.wristR} ra={foreR[0]} rb={foreR[1]} />
      <Hand elbow={j.elbowR} wrist={j.wristR} />
    </G>
  )
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`}
      testID="pose-figure"
    >
      <Defs>
        <LinearGradient id="skin" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="190" y2="0">
          <Stop offset="0" stopColor={LIGHT} />
          <Stop offset="0.45" stopColor={MID} />
          <Stop offset="1" stopColor={DEEP} />
        </LinearGradient>
        <LinearGradient id="top" gradientUnits="userSpaceOnUse" x1="70" y1="90" x2="180" y2="230">
          <Stop offset="0" stopColor={MID} />
          <Stop offset="0.6" stopColor={DEEP} />
          <Stop offset="1" stopColor={SHADE} />
        </LinearGradient>
        <LinearGradient id="chairFill" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={C.elevated} />
          <Stop offset="1" stopColor={C.surface} />
        </LinearGradient>
        <RadialGradient id="head" cx="35%" cy="30%" r="80%">
          <Stop offset="0" stopColor={LIGHT} />
          <Stop offset="0.55" stopColor={MID} />
          <Stop offset="1" stopColor={DEEP} />
        </RadialGradient>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={C.accent} stopOpacity={0.3} />
          <Stop offset="1" stopColor={C.accent} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="shadow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={C.scrim} stopOpacity={0.95} />
          <Stop offset="1" stopColor={C.scrim} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="chestLight" cx="50%" cy="30%" r="70%">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.5} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {/* depth: soft glow behind the body (moves least), floor plane and shadow */}
      <Ellipse cx={120 + par * 0.5} cy={170} rx={130} ry={150} fill="url(#glow)" />
      <Ellipse cx={120 + par * 0.25} cy={VIEW.ground + 3} rx={112} ry={14} fill="url(#shadow)" />
      <Ellipse
        cx={120 + par * 0.25}
        cy={VIEW.ground + 2}
        rx={86}
        ry={7}
        fill="none"
        stroke={C.accent}
        strokeOpacity={0.18}
        strokeWidth={1}
      />
      {/* chair: solid, behind the body */}
      {seat > 0.01 ? (
        <G opacity={seat} transform={`translate(${f(-par * 0.1)} 0)`}>
          <Line
            x1={78}
            y1={seatY + 14}
            x2={74}
            y2={VIEW.ground}
            stroke={C.border}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Line
            x1={162}
            y1={seatY + 14}
            x2={166}
            y2={VIEW.ground}
            stroke={C.border}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Line
            x1={120}
            y1={seatY + 14}
            x2={120}
            y2={VIEW.ground - 6}
            stroke={C.hairline}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Rect
            x={70}
            y={seatY - 98}
            width={100}
            height={84}
            rx={16}
            fill="url(#chairFill)"
            stroke={C.textMuted}
            strokeOpacity={0.45}
            strokeWidth={1.2}
          />
          <Rect
            x={76}
            y={seatY - 92}
            width={88}
            height={6}
            rx={3}
            fill={C.accent}
            fillOpacity={0.12}
          />
          <Rect
            x={58}
            y={seatY - 2}
            width={124}
            height={20}
            rx={9}
            fill="url(#chairFill)"
            stroke={C.textMuted}
            strokeOpacity={0.55}
            strokeWidth={1.2}
          />
          <Line
            x1={66}
            y1={seatY + 1}
            x2={174}
            y2={seatY + 1}
            stroke={LIGHT}
            strokeOpacity={0.35}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </G>
      ) : null}
      {guide && gj ? <Ghost pose={guide.ghost} opacity={0.22 + 0.4 * moving} /> : null}
      {/* legs */}
      <Limb a={j.hipL} b={j.kneeL} ra={11.5} rb={8.6} fill="url(#top)" />
      <Limb a={j.kneeL} b={j.ankleL} ra={8.2} rb={5.6} fill="url(#top)" />
      <Limb a={j.hipR} b={j.kneeR} ra={11.5} rb={8.6} fill="url(#top)" />
      <Limb a={j.kneeR} b={j.ankleR} ra={8.2} rb={5.6} fill="url(#top)" />
      <Foot ankle={j.ankleL} side={-1} />
      <Foot ankle={j.ankleR} side={1} />
      {/* far arm behind the chest */}
      {farR ? armR : null}
      {farL ? armL : null}
      {/* torso */}
      <Limb a={j.c7} b={j.neck} ra={7} rb={5.6} />
      <Path
        d={torsoPath(j)}
        fill="url(#top)"
        stroke={LIGHT}
        strokeOpacity={0.28}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <Ellipse cx={chest.x - 8} cy={chest.y - 14} rx={26} ry={30} fill="url(#chestLight)" />
      <Path
        d={`M ${P(j.c7)} Q ${f(sternumX)} ${f((j.c7.y + j.hipC.y) / 2)} ${f(
          j.hipC.x + (sternumX - j.hipC.x) * 0.5
        )} ${f(j.hipC.y)}`}
        stroke={LIGHT}
        strokeOpacity={0.22}
        strokeWidth={1.2}
        fill="none"
      />
      <Circle cx={j.shoulderL.x} cy={j.shoulderL.y} r={8.6} fill="url(#skin)" />
      <Circle cx={j.shoulderR.x} cy={j.shoulderR.y} r={8.6} fill="url(#skin)" />
      {/* head */}
      <Circle cx={j.head.x} cy={j.head.y} r={j.headR} fill="url(#head)" />
      <Path
        d={`M ${f(j.head.x - j.headR * 0.8)} ${f(j.head.y - 4)} Q ${f(j.head.x)} ${f(
          j.head.y - j.headR * 1.35
        )} ${f(j.head.x + j.headR * 0.8)} ${f(j.head.y - 4)} Q ${f(j.head.x)} ${f(
          j.head.y - j.headR * 0.55
        )} ${f(j.head.x - j.headR * 0.8)} ${f(j.head.y - 4)} Z`}
        fill={SHADE}
        fillOpacity={0.55}
        transform={`rotate(${f(j.headTilt)} ${f(j.head.x)} ${f(j.head.y)})`}
      />
      <Path
        d={`M ${f(j.head.x + faceOff - 2.5)} ${f(j.head.y + 4)} Q ${f(j.head.x + faceOff + 1)} ${f(
          j.head.y + 8
        )} ${f(j.head.x + faceOff + 4)} ${f(j.head.y + 4)}`}
        stroke={SHADE}
        strokeOpacity={0.55}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
        transform={`rotate(${f(j.headTilt)} ${f(j.head.x)} ${f(j.head.y)})`}
      />
      <Path
        d={`M ${f(j.head.x - 11)} ${f(j.head.y - 11)} A ${f(j.headR)} ${f(j.headR)} 0 0 1 ${f(
          j.head.x - 2
        )} ${f(j.head.y - 16.5)}`}
        stroke={LIGHT}
        strokeOpacity={0.6}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
      />
      {/* near arms in front */}
      {!farR ? armR : null}
      {!farL ? armL : null}
      {/* guidance: focus ring and direction arrow */}
      {ring && guide ? (
        <G>
          <Circle
            cx={ring.x}
            cy={ring.y}
            r={ring.r + 7 * guide.pulse}
            fill="none"
            stroke={C.accent}
            strokeOpacity={0.12 + 0.3 * (1 - guide.pulse)}
            strokeWidth={7}
          />
          <Circle
            cx={ring.x}
            cy={ring.y}
            r={ring.r}
            fill="none"
            stroke={C.accent}
            strokeOpacity={0.95}
            strokeWidth={1.8}
            strokeDasharray="3 5"
          />
        </G>
      ) : null}
      {arrow && guide ? (
        <G
          opacity={0.4 + 0.6 * moving}
          stroke={C.warm}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <Path d={arrow.path} strokeOpacity={0.35} strokeWidth={7} />
          <Path d={arrow.path} />
          <Path d={arrow.head} />
        </G>
      ) : null}
    </Svg>
  )
}
