import { ImageSourcePropType } from 'react-native'

/**
 * Hub & program card art only (like BREATHE_IMAGES).
 * Guided session steps still use vector poses in assets/yoga/poses/.
 */
export const YOGA_IMAGES = {
  hubHero: require('../assets/images/yoga/yoga-hub-hero.webp'),
  programMorning: require('../assets/images/yoga/yoga-morning-routine.webp'),
  eveningWindDown: require('../assets/images/yoga/yoga-evening-wind-down.webp'),
} as const

export { YOGA_COURSE_COVERS, getYogaCourseCover } from './yoga-course-covers'
