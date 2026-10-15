# Pose motion prototype (2026-10-15)

Status: prototype, NOT yoga-teacher-approved. Pose angles are artistic approximations.

- Rig + maths: `components/yoga/poseRig/rig.ts` (joint angles, forward kinematics, easing, `poseAt`, mirror).
- Drawing: `components/yoga/poseRig/PoseFigure.tsx` (SVG, mint line, under-stroke glow, floor glow, chair, ghost trail, pulsing focus ring, direction arrow).
- Stage: `components/yoga/PoseStage.tsx`, used by the voice player. Pose = pure function of the session clock's `stepElapsedMs`, so pause, skip and back cannot drift it from the voice. Steps without a rig get the existing still with a 420 ms crossfade.
- Rigged steps: `neck-ear-r/l` (seated neck release), `twist-r/l/both` (seated twist), `reach-lean-r/l` (standing side stretch). Moves take min(2.6 s, 40% of the step).
- QA session: open `/yoga/move/pose-motion-demo?voiceqa=1&posemotion=1` (not part of the release set, validators ignore it).
- Shots: `node scripts/shot-pose-motion.mjs` (needs a web export on :8093) -> `shots/pose-motion/`.
- Conventions: the figure mirrors the viewer (user's right = screen right). Twist is a 2D narrowing of the shoulder line, not true 3D. The "Breathe in/out" tag runs on a fixed 4 s / 6 s loop and is not a spoken cue.
