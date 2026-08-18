import type { ImageSourcePropType } from 'react-native'
import type { GuidedPlaylistId } from './guidedVideos'

/**
 * Course-family covers for guided / yoga playlist heroes.
 *
 * One photo per practice family — not a unique random image per playlist,
 * and not the same meditation still on every course.
 */
const FAMILY = {
  breath: require('../assets/images/guided/cover-guided-breath.webp'),
  calm: require('../assets/images/guided/cover-calm-mind.webp'),
  workplace: require('../assets/images/guided/cover-workplace-wellness.webp'),
  desk: require('../assets/images/guided/cover-desk-yoga.webp'),
  challenge: require('../assets/images/guided/cover-30-day-yoga.webp'),
  beginner: require('../assets/images/guided/cover-beginner-yoga.webp'),
  power: require('../assets/images/guided/cover-total-body.webp'),
  neck: require('../assets/images/guided/cover-neck-shoulders.webp'),
  restore: require('../assets/images/guided/cover-stress-restore.webp'),
  flexibility: require('../assets/images/guided/cover-flexibility-yoga.webp'),
  spine: require('../assets/images/guided/cover-back-pain.webp'),
  evening: require('../assets/images/guided/cover-bedtime-yoga.webp'),
  hips: require('../assets/images/guided/cover-hips-core.webp'),
  morning: require('../assets/images/guided/cover-morning-yoga.webp'),
  stretch: require('../assets/images/guided/cover-stretch-mobility.png'),
  workout: require('../assets/images/guided/cover-daily-workout.png'),
  meditation: require('../assets/images/guided/cover-bk-meditation.png'),
} as const

const PLAYLIST_FAMILY: Record<GuidedPlaylistId, keyof typeof FAMILY> = {
  breathe_calm_playlist: 'breath',
  calm_down_playlist: 'calm',
  health_at_work_playlist: 'workplace',
  psychhub_workplace_playlist: 'workplace',
  yoga_video_playlist: 'desk',
  yoga_30_day_playlist: 'challenge',
  yoga_7_day_beginner_playlist: 'beginner',
  yoga_total_body_playlist: 'power',
  yoga_office_break_playlist: 'desk',
  yoga_neck_shoulder_playlist: 'neck',
  yoga_stress_playlist: 'restore',
  yoga_flexibility_playlist: 'flexibility',
  yoga_seated_chair_playlist: 'desk',
  yoga_anxiety_playlist: 'restore',
  yoga_back_pain_playlist: 'spine',
  yoga_bedtime_playlist: 'evening',
  yoga_hips_core_playlist: 'hips',
  yoga_morning_wake_up_playlist: 'morning',
  yoga_weight_loss_playlist: 'power',
  stretch_mobility_playlist: 'stretch',
  daily_workout_week_playlist: 'workout',
  bk_meditation_playlist: 'meditation',
}

export const PRAANI_STUDIO_BUMPER: ImageSourcePropType = require('../assets/images/guided/praani-studio-bumper.webp')

export function guidedPlaylistCover(playlistId: GuidedPlaylistId): ImageSourcePropType {
  return FAMILY[PLAYLIST_FAMILY[playlistId]]
}
