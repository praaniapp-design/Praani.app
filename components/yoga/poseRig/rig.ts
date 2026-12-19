/**
 * Pose rig: a front-view figure described by joint angles. Pure maths, no React, so it is unit-testable.
 * Conventions (screen space, y down):
 *  - The figure mirrors the viewer: the user's RIGHT is the RIGHT of the screen.
 *  - Angles are degrees. 0 = pointing straight down, positive = toward screen-right (+x).
 *  - Arm angles (`ua*`) are relative to the spine; `fe*` is the elbow bend added to the upper arm.
 *  - Thigh and shin angles are absolute (pelvis stays level), `thighScale` foreshortens thighs when seated.
 *  - `yaw` is torso twist: it narrows the shoulder line (cos), a flat 2D stand-in for real 3D rotation.
 * This is a prototype of motion, not a yoga-teacher-verified pose library.
 */
export type Pose = {
  hipX: number
  hipY: number
  spine: number
  yaw: number
  shoulderTilt: number
  neck: number
  headYaw: number
  uaL: number
  feL: number
  uaR: number
  feR: number
  thL: number
  thR: number
  thighScale: number
  snL: number
  snR: number
  /** 0..1 chair visibility (1 = seated). */
  chair: number
}
export type PoseKey = keyof Pose
export type Pt = { x: number; y: number }
export type Joints = {
  head: Pt
  neck: Pt
  /** Base of the neck (between the shoulders). */
  c7: Pt
  shoulderL: Pt
  shoulderR: Pt
  elbowL: Pt
  elbowR: Pt
  wristL: Pt
  wristR: Pt
  hipL: Pt
  hipR: Pt
  hipC: Pt
  kneeL: Pt
  kneeR: Pt
  ankleL: Pt
  ankleR: Pt
  headTilt: number
  headR: number
}

export const VIEW = { w: 240, h: 330, ground: 315 }
/** Drawing window: wider than the body so the chair, arms and parallax have room. */
export const FRAME = { x: -5, y: 30, w: 250, h: 300 }
export const LEN = {
  torso: 78,
  shoulderDrop: 10,
  neck: 12,
  headR: 17,
  shoulderW: 30,
  hipW: 17,
  upperArm: 46,
  foreArm: 42,
  thigh: 70,
  shin: 68,
}

const rad = (d: number) => (d * Math.PI) / 180
/** Direction for an angle measured from straight-down, positive toward +x. */
const dir = (deg: number): Pt => ({ x: Math.sin(rad(deg)), y: Math.cos(rad(deg)) })
const add = (p: Pt, d: Pt, len: number): Pt => ({ x: p.x + d.x * len, y: p.y + d.y * len })

export function computeJoints(p: Pose): Joints {
  const lean = rad(p.spine)
  const up: Pt = { x: Math.sin(lean), y: -Math.cos(lean) }
  const hipC: Pt = { x: p.hipX, y: p.hipY }
  const neck = add(hipC, up, LEN.torso)
  const sc = add(hipC, up, LEN.torso - LEN.shoulderDrop)
  const sAng = rad(p.spine + p.shoulderTilt)
  const sAxis: Pt = { x: Math.cos(sAng), y: Math.sin(sAng) }
  const sw = LEN.shoulderW * Math.max(0.2, Math.cos(rad(p.yaw)))
  const shoulderR = add(sc, sAxis, sw)
  const shoulderL = add(sc, sAxis, -sw)
  const hw = LEN.hipW * Math.max(0.4, Math.cos(rad(p.yaw * 0.4)))
  const hipR = { x: hipC.x + hw, y: hipC.y }
  const hipL = { x: hipC.x - hw, y: hipC.y }
  const body = -p.spine
  const arm = (sh: Pt, ua: number, fe: number) => {
    const u = body + ua
    const elbow = add(sh, dir(u), LEN.upperArm)
    return { elbow, wrist: add(elbow, dir(u + fe), LEN.foreArm) }
  }
  const aL = arm(shoulderL, p.uaL, p.feL)
  const aR = arm(shoulderR, p.uaR, p.feR)
  const kneeL = add(hipL, dir(p.thL), LEN.thigh * p.thighScale)
  const kneeR = add(hipR, dir(p.thR), LEN.thigh * p.thighScale)
  const headTilt = p.spine + p.neck
  const hu: Pt = { x: Math.sin(rad(headTilt)), y: -Math.cos(rad(headTilt)) }
  return {
    head: add(neck, hu, LEN.neck + LEN.headR),
    neck: add(neck, hu, LEN.neck),
    c7: neck,
    shoulderL,
    shoulderR,
    elbowL: aL.elbow,
    elbowR: aR.elbow,
    wristL: aL.wrist,
    wristR: aR.wrist,
    hipL,
    hipR,
    hipC,
    kneeL,
    kneeR,
    ankleL: add(kneeL, dir(p.snL), LEN.shin),
    ankleR: add(kneeR, dir(p.snR), LEN.shin),
    headTilt,
    headR: LEN.headR,
  }
}

// ---- poses -----------------------------------------------------------------------------------------------------

const SEATED: Pose = {
  hipX: 120,
  hipY: 237,
  spine: 0,
  yaw: 0,
  shoulderTilt: 0,
  neck: 0,
  headYaw: 0,
  uaL: -9,
  feL: 12,
  uaR: 9,
  feR: -12,
  thL: -55,
  thR: 55,
  thighScale: 0.25,
  snL: -3,
  snR: 3,
  chair: 1,
}
const STANDING: Pose = {
  hipX: 120,
  hipY: 177,
  spine: 0,
  yaw: 0,
  shoulderTilt: 0,
  neck: 0,
  headYaw: 0,
  uaL: -7,
  feL: 5,
  uaR: 7,
  feR: -5,
  thL: -3,
  thR: 3,
  thighScale: 1,
  snL: -3,
  snR: 3,
  chair: 0,
}
export const POSES = {
  seatedNeutral: SEATED,
  standingNeutral: STANDING,
  /** Seated neck release: ear toward the RIGHT shoulder. */
  neckReleaseR: {
    ...SEATED,
    neck: 46,
    headYaw: 10,
    shoulderTilt: -6,
    uaL: -15,
    feL: 6,
    uaR: 12,
    feR: -22,
  } as Pose,
  /** Seated twist toward the RIGHT: left hand to right knee, right hand to the chair back. */
  seatedTwistR: {
    ...SEATED,
    yaw: 64,
    headYaw: 56,
    neck: 0,
    spine: 0,
    uaL: 28,
    feL: 16,
    uaR: 30,
    feR: 14,
  } as Pose,
  /** Standing side stretch toward the RIGHT: both arms overhead, ribs long, hips shift left. */
  standSideR: {
    ...STANDING,
    spine: 22,
    hipX: 104,
    neck: -6,
    shoulderTilt: 6,
    uaL: 172,
    feL: -45,
    uaR: 192,
    feR: -35,
    thL: -4,
    thR: 7,
    snL: -4,
    snR: 7,
  } as Pose,
} as const

const SWAP: [PoseKey, PoseKey][] = [
  ['uaL', 'uaR'],
  ['feL', 'feR'],
  ['thL', 'thR'],
  ['snL', 'snR'],
]
/** Mirror a pose left <-> right (for the LEFT-side version of a pose). */
export function mirrorPose(p: Pose): Pose {
  const o: Pose = { ...p }
  for (const [a, b] of SWAP) {
    ;(o as Record<PoseKey, number>)[a] = -p[b]
    ;(o as Record<PoseKey, number>)[b] = -p[a]
  }
  o.hipX = 240 - p.hipX
  o.spine = -p.spine
  o.shoulderTilt = -p.shoulderTilt
  o.neck = -p.neck
  o.headYaw = -p.headYaw
  o.yaw = -p.yaw
  return o
}

export type Keyframe = {
  /** 0..1 of the step; the move starts here and takes `moveMs`. */ at: number
  pose: Pose
}

type RigDef = (side: 'right' | 'left' | 'both') => Keyframe[]
const R = POSES
const RIGS: Record<string, RigDef> = {
  'neck-ear-r': () => [{ at: 0, pose: R.neckReleaseR }],
  'neck-ear-l': () => [{ at: 0, pose: mirrorPose(R.neckReleaseR) }],
  'twist-r': () => [{ at: 0, pose: R.seatedTwistR }],
  'twist-l': () => [{ at: 0, pose: mirrorPose(R.seatedTwistR) }],
  'twist-both': () => [
    { at: 0, pose: R.seatedTwistR },
    { at: 0.5, pose: mirrorPose(R.seatedTwistR) },
  ],
  'reach-lean-r': () => [{ at: 0, pose: R.standSideR }],
  'reach-lean-l': () => [{ at: 0, pose: mirrorPose(R.standSideR) }],
}

export const hasRig = (stepKey: string) => stepKey in RIGS
export const rigKeyframes = (stepKey: string): Keyframe[] | null =>
  RIGS[stepKey] ? RIGS[stepKey]('both') : null
export const neutralFor = (place?: string): Pose =>
  /^standing/i.test(place ?? '') ? R.standingNeutral : R.seatedNeutral
/** The pose a step ends in: its last keyframe, or the neutral pose of that place when it has no rig. */
export function endPose(stepKey: string, place?: string): Pose {
  const k = rigKeyframes(stepKey)
  return k ? k[k.length - 1].pose : neutralFor(place)
}

// ---- timing ----------------------------------------------------------------------------------------------------

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const o = { ...a } as Record<PoseKey, number>
  ;(Object.keys(a) as PoseKey[]).forEach((k) => {
    o[k] = a[k] + (b[k] - a[k]) * t
  })
  return o as unknown as Pose
}

/** Length of a move between poses: slow and calm, never more than 40% of the step. */
export const moveMs = (stepMs: number) => Math.max(600, Math.min(2600, stepMs * 0.4))

/**
 * Pose at `elapsedMs` into a step, entered from `from`. This is the whole contract with the session clock:
 * same step timing in, same pose out, so pause / skip / back can never drift the figure from the voice.
 */
export function poseAt(from: Pose, frames: Keyframe[], stepMs: number, elapsedMs: number): Pose {
  const mv = moveMs(stepMs)
  let cur = from
  for (const f of frames) {
    const start = f.at * stepMs
    if (elapsedMs <= start) return cur
    const t = clamp01((elapsedMs - start) / mv)
    if (t < 1) return lerpPose(cur, f.pose, easeInOutCubic(t))
    cur = f.pose
  }
  return cur
}

/** Slow shoulder-and-ribs rise and fall (about 6 breaths a minute) layered on a held pose. */
export function withBreath(p: Pose, elapsedMs: number, amount = 1): Pose {
  const s = Math.sin((elapsedMs / 10000) * Math.PI * 2)
  return {
    ...p,
    hipY: p.hipY,
    shoulderTilt: p.shoulderTilt,
    neck: p.neck + s * 0.8 * amount,
    uaL: p.uaL - s * 0.6 * amount,
    uaR: p.uaR + s * 0.6 * amount,
  }
}

// ---- what to point at --------------------------------------------------------------------------------------------

export type FocusKind = 'head' | 'torso' | 'flank'
export type Focus = {
  kind: FocusKind
  ring: 'head' | 'chest' | 'wrists'
  arrow: 'head' | 'wristL' | 'wristR' | 'wrists'
  label: string
}
const FOCUS: Record<string, Focus> = {
  'neck-ear-r': { kind: 'head', ring: 'head', arrow: 'head', label: 'Neck' },
  'neck-ear-l': { kind: 'head', ring: 'head', arrow: 'head', label: 'Neck' },
  'twist-r': { kind: 'torso', ring: 'chest', arrow: 'wristL', label: 'Spine' },
  'twist-l': { kind: 'torso', ring: 'chest', arrow: 'wristR', label: 'Spine' },
  'twist-both': { kind: 'torso', ring: 'chest', arrow: 'wristL', label: 'Spine' },
  'reach-lean-r': { kind: 'flank', ring: 'chest', arrow: 'wrists', label: 'Side body' },
  'reach-lean-l': { kind: 'flank', ring: 'chest', arrow: 'wrists', label: 'Side body' },
}
export const focusFor = (stepKey: string): Focus | null => FOCUS[stepKey] ?? null

/** Which half of the breath cycle (10 s: 4 s in, 6 s out) a time falls in. Text only; never claims to be a spoken cue. */
export function breathPhase(elapsedMs: number): { phase: 'in' | 'out'; t: number } {
  const m = ((elapsedMs % 10000) + 10000) % 10000
  return m < 4000 ? { phase: 'in', t: m / 4000 } : { phase: 'out', t: (m - 4000) / 6000 }
}
