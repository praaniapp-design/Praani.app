import type { ImageSourcePropType } from 'react-native'
import type { MainStackParamList } from '../../../types'

export type HomeModalityId =
  | 'yoga'
  | 'breathe'
  | 'meditate'
  | 'habits'
  | 'walk'
  | 'yoga_sessions'

export type HomeModalityConfig = {
  id: HomeModalityId
  title: string
  subtitle: string
  duration: string
  image: ImageSourcePropType
  accentColor: string
  route: keyof Pick<
    MainStackParamList,
    'YogaHome' | 'BreathingScreen' | 'ResetExplore' | 'HabitsHome' | 'WalkHome' | 'GuidedVideoHome'
  >
  /** Optional params for GuidedVideoHome deep-links (e.g. yoga-only playlist). */
  routeParams?: MainStackParamList['GuidedVideoHome']
  icon:
    | 'body-outline'
    | 'ellipse-outline'
    | 'play-circle-outline'
    | 'checkmark-done-outline'
    | 'videocam-outline'
    | 'leaf-outline'
    | 'walk-outline'
}

export const HOME_MODALITIES: HomeModalityConfig[] = [
  {
    id: 'yoga',
    title: 'Yoga',
    subtitle: 'Beginner to advanced',
    duration: '10 min',
    image: require('../../../assets/images/home/yoga-practice-bright.webp'),
    accentColor: '#3F6F58',
    route: 'YogaHome',
    icon: 'body-outline',
  },
  {
    id: 'breathe',
    title: 'Breathe',
    subtitle: 'Calm in 2 minutes',
    duration: '2 min',
    image: require('../../../assets/images/home/breathe-practice-bright.webp'),
    accentColor: '#3F6F58',
    route: 'BreathingScreen',
    icon: 'ellipse-outline',
  },
  {
    id: 'meditate',
    title: 'Resets',
    subtitle: 'Guided resets',
    duration: '~1 min',
    image: require('../../../assets/images/home/meditate-practice-bright.webp'),
    accentColor: '#3F6F58',
    route: 'ResetExplore',
    icon: 'play-circle-outline',
  },
  {
    id: 'habits',
    title: 'Habits',
    subtitle: 'Your daily practice',
    duration: 'Daily',
    image: require('../../../assets/images/home/habits-practice-bright.webp'),
    accentColor: '#3F6F58',
    route: 'HabitsHome',
    icon: 'checkmark-done-outline',
  },
  {
    id: 'walk',
    title: 'Walk',
    subtitle: 'Step outside · clear your head',
    duration: '5–15 min',
    image: require('../../../assets/images/home/home-walk-portrait.png'),
    accentColor: '#3F6F58',
    route: 'WalkHome',
    icon: 'walk-outline',
  },
  {
    id: 'yoga_sessions',
    title: 'Yoga',
    subtitle: 'Desk, morning and evening sessions',
    duration: 'Guided',
    image: require('../../../assets/images/home/yoga-videos-bright.webp'),
    accentColor: '#3F6F58',
    route: 'GuidedVideoHome',
    routeParams: { library: 'yoga' },
    icon: 'body-outline',
  },
]

export const HOME_PRIMARY_MODALITIES = HOME_MODALITIES.filter(
  (m) =>
    m.id === 'yoga' ||
    m.id === 'breathe' ||
    m.id === 'meditate' ||
    m.id === 'habits' ||
    m.id === 'walk'
)

/** No secondary shelf: everything yoga lives in the one Yoga hub. */
export const HOME_MORE_MODALITIES: HomeModalityConfig[] = []
