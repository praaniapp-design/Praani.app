import type { ScheduledPose, YogaCourse } from '../yoga-types'

function sched(items: { slug: string; seconds: number; note?: string }[]): ScheduledPose[] {
  return items.map(({ slug, seconds, note }) => ({
    pose_slug: slug,
    duration_seconds: seconds,
    transition_note: note,
  }))
}

function flagship(c: Omit<YogaCourse, 'scheduled'> & { scheduled: ScheduledPose[] }): YogaCourse {
  return c
}

/** Hand-tuned chair-only sequences — stay seated throughout. */
export const OFFICE_CHAIR_FLAGSHIP: YogaCourse[] = [
  flagship({
    id: 'chair-professional-10',
    name: 'Professional Seated Reset · 10 min',
    subtitle: 'Discreet practice for open-plan offices',
    level: 'Beginner',
    duration_minutes: 10,
    focus: 'Stress Relief',
    thumbnail_pose_slug: 'easy',
    color_accent: '#0D9488',
    rest_between_poses: 5,
    collection_id: 'chair-at-desk',
    benefit_headline: 'Reset posture without leaving your desk',
    session_kind: 'standard',
    workplace_tag: 'At your desk',
    scheduled: sched([
      { slug: 'easy', seconds: 32, note: 'Sit tall. Breathe slowly and naturally.' },
      { slug: 'seated-cat', seconds: 35, note: 'Exhale — gentle round.' },
      { slug: 'seated-cow', seconds: 35, note: 'Inhale — open the chest.' },
      { slug: 'knee-pile-eagle', seconds: 45, note: 'Release shoulders and upper back.' },
      { slug: 'easy-twist', seconds: 50, note: 'Twist to the right, then left.' },
      { slug: 'bound-angle', seconds: 60, note: 'Knees apart — hip opening in the chair.' },
      { slug: 'easy-forward', seconds: 50, note: 'Fold forward over the legs.' },
      { slug: 'easy', seconds: 45, note: 'Return upright. Steady breath.' },
    ]),
  }),
  flagship({
    id: 'chair-boardroom-6',
    name: 'Boardroom Chair Calm · 6 min',
    subtitle: 'Composed breath work before you speak',
    level: 'Beginner',
    duration_minutes: 5,
    focus: 'Stress Relief',
    thumbnail_pose_slug: 'bound-angle',
    color_accent: '#0D9488',
    rest_between_poses: 4,
    collection_id: 'chair-at-desk',
    benefit_headline: 'Steady nerves while seated',
    session_kind: 'express',
    workplace_tag: 'Before presentations',
    scheduled: sched([
      { slug: 'easy', seconds: 32, note: 'Sit tall. Steady breath.' },
      { slug: 'bound-angle', seconds: 55 },
      { slug: 'easy-forward', seconds: 50 },
      { slug: 'easy', seconds: 50, note: 'Eyes soft. Shoulders down.' },
    ]),
  }),
  flagship({
    id: 'chair-workday-12',
    name: 'Workday Chair Flow · 12 min',
    subtitle: 'Structured seated combinations for long desk days',
    level: 'Beginner',
    duration_minutes: 12,
    focus: 'Flexibility',
    thumbnail_pose_slug: 'butterfly',
    color_accent: '#0D9488',
    rest_between_poses: 6,
    collection_id: 'chair-at-desk',
    benefit_headline: 'Full seated flow at your workstation',
    session_kind: 'standard',
    workplace_tag: 'Lunch at desk',
    scheduled: sched([
      { slug: 'easy', seconds: 32, note: 'Center. Soften the shoulders.' },
      { slug: 'seated-cat', seconds: 30 },
      { slug: 'seated-cow', seconds: 30 },
      { slug: 'marichi-iii', seconds: 55, note: 'Seated twist — both sides.' },
      { slug: 'butterfly', seconds: 65 },
      { slug: 'knee-pile-eagle-forward', seconds: 45 },
      { slug: 'seated-forward-bend-preparation', seconds: 55 },
      { slug: 'easy-twist', seconds: 50 },
      { slug: 'easy', seconds: 50 },
    ]),
  }),
]
