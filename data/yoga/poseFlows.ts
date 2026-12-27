/**
 * Praani flows: short, on-screen yoga sequences built from the existing pose library.
 * Pose, timer and cues; no voice track. They play in GuidedSession. Gentle, floor-safe orders:
 * warm up first, no inversions, a rest at the end. Beginner poses only (a test holds that line).
 */
import type { ScheduledPose } from '../yoga-types'

export type PoseFlow = {
  id: string
  title: string
  line: string
  when: string
  image: number
  /** Playable without membership, so anyone can try the format. */
  free?: boolean
  rest: number
  poses: ScheduledPose[]
}

const p = (
  pose_slug: string,
  duration_seconds: number,
  transition_note?: string
): ScheduledPose => ({
  pose_slug,
  duration_seconds,
  ...(transition_note ? { transition_note } : null),
})
const BOTH = 'Change sides halfway.'

/* eslint-disable @typescript-eslint/no-var-requires */
export const POSE_FLOWS: PoseFlow[] = [
  {
    id: 'after-laptop',
    title: 'After the laptop',
    line: 'Open the chest and upper back that a screen closes.',
    when: 'End of a long desk day',
    image: require('../../assets/images/guided/cover-beginner-yoga.webp'),
    free: true,
    rest: 5,
    poses: [
      p('easy', 30, 'Sit tall. Let the shoulders fall.'),
      p('seated-cat', 30),
      p('seated-cow', 30),
      p('easy-twist', 60, BOTH),
      p('cat', 30),
      p('dog', 30),
      p('child-wide', 60),
      p('sphinx', 45),
      p('corpse-constructive', 60, 'Knees up, feet wide. Let the back rest.'),
    ],
  },
  {
    id: 'sitting-hips',
    title: 'Hips that sat all day',
    line: 'Slow floor shapes for the front and outside of the hips.',
    when: 'After a long commute',
    image: require('../../assets/images/guided/cover-hips-core.webp'),
    rest: 6,
    poses: [
      p('easy', 30),
      p('butterfly', 60),
      p('cat', 30),
      p('dog', 30),
      p('lunge-kneeling', 80, BOTH),
      p('child', 45),
      p('figure-four', 80, BOTH),
      p('blissful-baby', 45),
      p('corpse', 60),
    ],
  },
  {
    id: 'lunch-standing',
    title: 'Standing lunch break',
    line: 'No mat, no floor. Shoes can stay on.',
    when: 'Between meetings',
    image: require('../../assets/images/guided/cover-flexibility-yoga.webp'),
    rest: 4,
    poses: [
      p('mountain', 30),
      p('mountain-salute', 30),
      p('mountain-cactus-arms', 40),
      p('mountain-side-twist', 50, BOTH),
      p('forward-bend-half-way', 30),
      p('rag-doll', 40, 'Knees soft. Let the head hang.'),
      p('chair', 25),
      p('mountain', 40),
    ],
  },
  {
    id: 'lower-back-ease',
    title: 'Lower back ease',
    line: 'Gentle movement for a stiff, tired lower back.',
    when: 'When your back feels tight',
    image: require('../../assets/images/guided/cover-back-pain.webp'),
    rest: 6,
    poses: [
      p('corpse-constructive', 45),
      p('wind-removing-half', 60, BOTH),
      p('supine-spinal-twist', 80, BOTH),
      p('cat', 40),
      p('dog', 40),
      p('child', 60),
      p('sphinx', 40),
      p('child-wide', 45),
      p('corpse', 60),
    ],
  },
  {
    id: 'steady-legs',
    title: 'Steady legs, steady mind',
    line: 'Stronger standing shapes for slow afternoons.',
    when: 'Mid-afternoon dip',
    image: require('../../assets/images/guided/cover-30-day-yoga.webp'),
    rest: 6,
    poses: [
      p('mountain', 30),
      p('mountain-salute', 30),
      p('chair', 30),
      p('warrior-i', 60, BOTH),
      p('warrior-ii', 60, BOTH),
      p('triangle', 60, BOTH),
      p('goddess', 30),
      p('rag-doll', 45),
      p('mountain', 45),
    ],
  },
  {
    id: 'first-ten',
    title: 'Your first ten minutes',
    line: 'Never done yoga? Begin here, nice and slow.',
    when: 'Any quiet corner',
    image: require('../../assets/images/home/meditate-practice-bright.webp'),
    rest: 8,
    poses: [
      p('mountain', 45, 'Stand with your feet under your hips.'),
      p('mountain-salute', 40),
      p('forward-bend-half-way', 35),
      p('cat', 40),
      p('dog', 40),
      p('child', 60),
      p('seated-forward-bend', 50, 'Bend your knees as much as you like.'),
      p('easy-twist', 60, BOTH),
      p('corpse', 90),
    ],
  },
  {
    id: 'calm-evening-floor',
    title: 'Slow evening floor',
    line: 'Low, supported shapes to tell the day it is over.',
    when: 'After dinner',
    image: require('../../assets/images/guided/cover-bedtime-yoga.webp'),
    rest: 8,
    poses: [
      p('easy', 45),
      p('easy-forward', 60),
      p('bound-angle', 60),
      p('seated-forward-bend', 70),
      p('child-wide', 75),
      p('supine-spinal-twist', 90, BOTH),
      p('supine-bound-angle', 90),
      p('corpse', 120),
    ],
  },
  {
    id: 'weekend-long',
    title: 'Weekend unhurried',
    line: 'A fuller practice for a morning with nowhere to be.',
    when: 'Saturday or Sunday',
    image: require('../../assets/images/guided/cover-total-body.webp'),
    rest: 8,
    poses: [
      p('easy', 60),
      p('cat', 45),
      p('dog', 45),
      p('downward-dog', 45),
      p('lunge-kneeling', 90, BOTH),
      p('mountain-salute', 40),
      p('warrior-ii', 80, BOTH),
      p('triangle', 80, BOTH),
      p('goddess', 40),
      p('rag-doll', 50),
      p('cobra', 40),
      p('child', 60),
      p('butterfly', 70),
      p('head-to-knee', 90, BOTH),
      p('supine-spinal-twist', 90, BOTH),
      p('corpse', 150),
    ],
  },
]
/* eslint-enable @typescript-eslint/no-var-requires */

export const POSE_FLOW_BY_ID: Record<string, PoseFlow> = Object.fromEntries(
  POSE_FLOWS.map((f) => [f.id, f])
)

/** Honest length: every hold plus the rests between them. */
export function flowMinutes(f: PoseFlow): number {
  const sec = f.poses.reduce((n, x) => n + x.duration_seconds, 0) + f.rest * (f.poses.length - 1)
  return Math.max(1, Math.round(sec / 60))
}
