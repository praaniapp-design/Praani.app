import type { ImageSourcePropType } from 'react-native'
import type { DailyRoutineStep } from './resetProtocols'

/** Still-life thumbnails for the daily-flow path cards. */
const ART = {
  breathe: require('../assets/images/daily-flow/breathe-stones.webp'),
  yoga: require('../assets/images/daily-flow/yoga-mat.webp'),
  walk: require('../assets/images/daily-flow/walk-path.webp'),
  listen: require('../assets/images/daily-flow/meditate-stone.webp'),
  guided_video: require('../assets/images/daily-flow/guided-practice.webp'),
} as const

export function dailyFlowCardArt(step: DailyRoutineStep): ImageSourcePropType {
  return ART[step.modality]
}
