import {
  POSES,
  computeJoints,
  easeInOutCubic,
  endPose,
  hasRig,
  lerpPose,
  mirrorPose,
  moveMs,
  neutralFor,
  poseAt,
  rigKeyframes,
  VIEW,
} from '../rig'

describe('pose rig', () => {
  test('exposes every required joint', () => {
    const j = computeJoints(POSES.seatedNeutral)
    for (const k of [
      'head',
      'neck',
      'shoulderL',
      'shoulderR',
      'elbowL',
      'elbowR',
      'wristL',
      'wristR',
      'hipL',
      'hipR',
      'kneeL',
      'kneeR',
      'ankleL',
      'ankleR',
    ] as const) {
      expect(Number.isFinite(j[k].x) && Number.isFinite(j[k].y)).toBe(true)
    }
  })

  test('feet land on the ground line seated and standing', () => {
    for (const p of [POSES.seatedNeutral, POSES.standingNeutral]) {
      const j = computeJoints(p)
      expect(Math.abs(j.ankleL.y - VIEW.ground)).toBeLessThan(2.5)
      expect(Math.abs(j.ankleR.y - VIEW.ground)).toBeLessThan(2.5)
    }
  })

  test('every pose stays inside the drawing box', () => {
    const all = [
      ...Object.values(POSES),
      mirrorPose(POSES.neckReleaseR),
      mirrorPose(POSES.seatedTwistR),
      mirrorPose(POSES.standSideR),
    ]
    for (const p of all) {
      const j = computeJoints(p)
      for (const pt of [j.head, j.wristL, j.wristR, j.elbowL, j.elbowR, j.kneeL, j.kneeR]) {
        expect(pt.x).toBeGreaterThan(8)
        expect(pt.x).toBeLessThan(VIEW.w - 8)
        expect(pt.y).toBeGreaterThan(4)
        expect(pt.y).toBeLessThan(VIEW.h)
      }
    }
  })

  test('mirror is an involution and flips the head tilt', () => {
    const m = mirrorPose(mirrorPose(POSES.neckReleaseR))
    ;(Object.keys(m) as (keyof typeof m)[]).forEach((k) =>
      expect(m[k]).toBeCloseTo(POSES.neckReleaseR[k], 6)
    )
    const j = computeJoints(POSES.neckReleaseR)
    const jm = computeJoints(mirrorPose(POSES.neckReleaseR))
    expect(j.head.x).toBeGreaterThan(120)
    expect(jm.head.x).toBeLessThan(120)
    expect(j.head.x + jm.head.x).toBeCloseTo(240, 3)
  })

  test('neck release tilts the head toward the named side; twist narrows the shoulders', () => {
    const base = computeJoints(POSES.seatedNeutral)
    expect(computeJoints(POSES.neckReleaseR).head.x).toBeGreaterThan(base.head.x + 8)
    const tw = computeJoints(POSES.seatedTwistR)
    expect(tw.shoulderR.x - tw.shoulderL.x).toBeLessThan(
      (base.shoulderR.x - base.shoulderL.x) * 0.75
    )
  })

  test('side stretch lifts both wrists above the head', () => {
    const j = computeJoints(POSES.standSideR)
    expect(j.wristL.y).toBeLessThan(j.head.y)
    expect(j.wristR.y).toBeLessThan(j.head.y)
  })

  test('only the three prototype movements have rigs', () => {
    ;[
      'neck-ear-r',
      'neck-ear-l',
      'twist-r',
      'twist-l',
      'twist-both',
      'reach-lean-r',
      'reach-lean-l',
    ].forEach((k) => expect(hasRig(k)).toBe(true))
    ;['cat-cow', 'fold', 'shrug', 'settle'].forEach((k) => expect(hasRig(k)).toBe(false))
    expect(rigKeyframes('cat-cow')).toBeNull()
  })

  test('easing is monotonic with soft ends', () => {
    let prev = -1
    for (let i = 0; i <= 20; i++) {
      const v = easeInOutCubic(i / 20)
      expect(v).toBeGreaterThanOrEqual(prev)
      prev = v
    }
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(0.1)).toBeLessThan(0.1)
  })

  test('poseAt: starts at the previous pose, ends at the target, never past 40% of the step', () => {
    const from = endPose('neck-ear-r', 'At your chair')
    const frames = rigKeyframes('twist-r')!
    const stepMs = 12000
    expect(moveMs(stepMs)).toBeLessThanOrEqual(stepMs * 0.4)
    const a = poseAt(from, frames, stepMs, 0)
    expect(a.neck).toBeCloseTo(from.neck, 6)
    const mid = poseAt(from, frames, stepMs, moveMs(stepMs) / 2)
    expect(mid.yaw).toBeGreaterThan(0)
    expect(mid.yaw).toBeLessThan(POSES.seatedTwistR.yaw)
    const end = poseAt(from, frames, stepMs, moveMs(stepMs) + 1)
    expect(end.yaw).toBeCloseTo(POSES.seatedTwistR.yaw, 6)
    expect(poseAt(from, frames, stepMs, stepMs).yaw).toBeCloseTo(POSES.seatedTwistR.yaw, 6)
  })

  test('poseAt is a pure function of step time (pause / resume cannot drift it)', () => {
    const from = neutralFor('Standing at your desk')
    const frames = rigKeyframes('reach-lean-r')!
    expect(poseAt(from, frames, 20000, 1234)).toEqual(poseAt(from, frames, 20000, 1234))
  })

  test('two-sided twist switches sides at the half-way point', () => {
    const frames = rigKeyframes('twist-both')!
    const from = neutralFor('At your chair')
    const stepMs = 30000
    expect(poseAt(from, frames, stepMs, 8000).yaw).toBeGreaterThan(40)
    expect(poseAt(from, frames, stepMs, 15000 + moveMs(stepMs) + 100).yaw).toBeLessThan(-40)
  })

  test('seated to standing travels through blended poses (chair fades, hips rise)', () => {
    const mid = lerpPose(POSES.seatedNeutral, POSES.standingNeutral, 0.5)
    expect(mid.chair).toBeCloseTo(0.5, 6)
    expect(mid.hipY).toBeLessThan(POSES.seatedNeutral.hipY)
    expect(mid.hipY).toBeGreaterThan(POSES.standingNeutral.hipY)
  })
})
