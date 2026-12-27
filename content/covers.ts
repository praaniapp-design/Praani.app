/** Bright photography used on browse cards. One place, so the same thing always has the same picture. */
/* eslint-disable @typescript-eslint/no-var-requires */
export const COVER = {
  resets: require('../assets/images/home/meditate-practice-bright.webp'),
  yoga: require('../assets/images/home/home-yoga-portrait.webp'),
  breathe: require('../assets/images/home/breathe-practice-bright.webp'),
  sounds: require('../assets/images/sounds/waves.jpg'),
  sleep: require('../assets/images/guided/cover-calm-mind.webp'),
  walk: require('../assets/images/daily-flow/walk-path.webp'),
  stretch: require('../assets/images/guided/cover-desk-yoga.webp'),
  pranayama: require('../assets/images/guided/cover-guided-breath.webp'),
  reads: require('../assets/images/home/habits-practice-bright.webp'),
}

export const COURSE_COVER: Record<string, number> = {
  'work-stress-reset-7d': require('../assets/images/guided/cover-neck-shoulders.webp'),
  'calm-before-meetings-5d': require('../assets/images/guided/cover-workplace-wellness.webp'),
  'switch-off-after-work-5d': require('../assets/images/guided/cover-stress-restore.webp'),
  'confidence-at-work-7d': require('../assets/images/guided/cover-30-day-yoga.webp'),
  'focus-and-start-5d': require('../assets/images/home/habits-practice-bright.webp'),
  'first-week-7d': require('../assets/images/home/breathe-practice-bright.webp'),
}

/** Hero photo for the time of day on Home. */
export const DAY_COVER = {
  morning: require('../assets/images/guided/cover-morning-yoga.webp'),
  day: require('../assets/images/guided/cover-desk-yoga.webp'),
  dusk: require('../assets/images/home/guided-videos-bright.webp'),
  night: require('../assets/images/guided/cover-bedtime-yoga.webp'),
}
/* eslint-enable @typescript-eslint/no-var-requires */
