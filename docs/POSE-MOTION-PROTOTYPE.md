# Pose motion prototype (2026-10-15)

Status: prototype, NOT yoga-teacher-approved. Pose angles are artistic approximations.

- Rig + maths: `components/yoga/poseRig/rig.ts` (joint angles, forward kinematics, easing, `poseAt`, mirror).
- Drawing: `components/yoga/poseRig/PoseFigure.tsx` (SVG, mint line, under-stroke glow, floor glow, chair, ghost trail, pulsing focus ring, direction arrow).
- Stage: `components/yoga/PoseStage.tsx`, used by the voice player. Pose = pure function of the session clock's `stepElapsedMs`, so pause, skip and back cannot drift it from the voice. Steps without a rig get the existing still with a 420 ms crossfade.
- Rigged steps: `neck-ear-r/l` (seated neck release), `twist-r/l/both` (seated twist), `reach-lean-r/l` (standing side stretch). Moves take min(2.6 s, 40% of the step).
- QA session: open `/yoga/move/pose-motion-demo?voiceqa=1&posemotion=1` (not part of the release set, validators ignore it).
- Shots: `node scripts/shot-pose-motion.mjs` (needs a web export on :8093) -> `shots/pose-motion/`.
- Conventions: the figure mirrors the viewer (user's right = screen right). Twist is a 2D narrowing of the shoulder line, not true 3D. The "Breathe in/out" tag runs on a fixed 4 s / 6 s loop and is not a spoken cue.

## v2 (2026-10-15, later)
- Volumetric figure: tapered filled limbs, shaded torso, head, hands, feet, rim light on the lit side, floor shadow, solid chair, parallax glow. Far arm passes behind the chest in a twist.
- Studio stage: sessions with a rigged step use a large panel (backdrop, spotlight, floor) instead of the ring; other sessions keep the ring.
- Breath tag follows the SPOKEN cue: `poseRig/breathCue.ts` places "breathe in/out" by word position inside the enter clip (real clip duration from the manifest, or a words-per-second estimate when not rendered). Accurate to about a word; there are no word timestamps. The focus ring swells on "in" and settles on "out".
- Stronger moves: neck tilt 46 deg, twist 64 deg torso / 56 deg head, side stretch 22 deg lean with hands together.
- Shots: `shots/pose-motion/v1/` (stick figure) and `shots/pose-motion/v2/` (volumetric). Raw frames are kept outside the repo.

Honest v2 score (my judgement, not a teacher or designer review): premium 7/10, natural motion 6.5/10, clarity of demonstration 7.5/10, voice-to-pose correlation 8/10. Overall 7/10.
Not 8+ with SVG because: no true 3D (twist is a 2D squeeze), limbs are rigid capsules with no joint deformation, no hair/clothing/face detail, foreshortened thighs read as blobs, and poses are not teacher-validated. 8+ would need a skinned 3D or illustrated rig (Rive, Spine or a three.js skinned mesh) with real art, motion data reviewed by a yoga teacher, and a designer pass.

## Status: OFF (2026-10-15)
The rigged figure was rejected by the founder as a "flat skeleton". It is behind `components/yoga/poseRig/flag.ts` (`EXPO_PUBLIC_POSE_RIG=1`, default OFF). With the flag off the player is exactly the earlier ring with pose stills / typographic cards and the rise-in fade, and the `posemotion` QA session is unreachable. Rig, figure, stage and breath-cue code stay in the repo, unused. The breath tag and focus ring live only in the rigged stage, so they are off too.
