import type { ImageSourcePropType } from 'react-native'
import type { MainStackParamList } from '../../../types'

export type HomeModalityId =
  | 'yoga'
  | 'breathe'
  | 'meditate'
  | 'habits'
  | 'walk'
  | 'guided'
  | 'yoga_videos'
  | 'stretch_videos'
  | 'workout_videos'
  | 'bk_meditation_videos'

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
    accentColor: '#2E5E4E',
    route: 'YogaHome',
    icon: 'body-outline',
  },
  {
    id: 'breathe',
    title: 'Breathe',
    subtitle: 'Calm in 2 minutes',
    duration: '2 min',
    image: require('../../../assets/images/home/breathe-practice-bright.webp'),
    accentColor: '#2E5E4E',
    route: 'BreathingScreen',
    icon: 'ellipse-outline',
  },
  {
    id: 'meditate',
    title: 'Resets',
    subtitle: 'Guided voice resets',
    duration: '~1 min',
    image: require('../../../assets/images/home/meditate-practice-bright.webp'),
    accentColor: '#3D5A4C',
    route: 'ResetExplore',
    icon: 'play-circle-outline',
  },
  {
    id: 'habits',
    title: 'Habits',
    subtitle: 'Your daily practice',
    duration: 'Daily',
    image: require('../../../assets/images/home/habits-practice-bright.webp'),
    accentColor: '#2E5E4E',
    route: 'HabitsHome',
    icon: 'checkmark-done-outline',
  },
  {
    id: 'walk',
    title: 'Walk',
    subtitle: 'Step outside · clear your head',
    duration: '5–15 min',
    image: require('../../../assets/images/home/home-walk-portrait.png'),
    accentColor: '#2E5E4E',
    route: 'WalkHome',
    icon: 'walk-outline',
  },
  {
    id: 'guided',
    title: 'Guided videos',
    subtitle: 'Breath · Calm · Workplace',
    duration: 'Watch',
    image: require('../../../assets/images/home/guided-videos-bright.webp'),
    accentColor: '#2A5A4A',
    route: 'GuidedVideoHome',
    icon: 'leaf-outline',
  },
  {
    id: 'yoga_videos',
    title: 'Yoga videos',
    subtitle: 'Desk yoga · Office break · Neck & shoulders',
    duration: 'Watch',
    image: require('../../../assets/images/home/yoga-videos-bright.webp'),
    accentColor: '#2E5E4E',
    route: 'GuidedVideoHome',
    routeParams: { library: 'yoga' },
    icon: 'body-outline',
  },
  {
    id: 'stretch_videos',
    title: 'Stretch & mobility',
    subtitle: 'Mobility · Recover',
    duration: 'Watch',
    image: require('../../../assets/images/home/stretch-videos-bright.png'),
    accentColor: '#2E5E4E',
    route: 'GuidedVideoHome',
    routeParams: { library: 'stretch' },
    icon: 'body-outline',
  },
  {
    id: 'workout_videos',
    title: 'Daily workout',
    subtitle: 'Mon-Sun · Follow along',
    duration: 'Watch',
    image: require('../../../assets/images/home/workout-videos-bright.png'),
    accentColor: '#2E5E4E',
    route: 'GuidedVideoHome',
    routeParams: { library: 'workout' },
    icon: 'body-outline',
  },
  {
    id: 'bk_meditation_videos',
    title: 'Meditation videos',
    subtitle: 'Raja Yoga · Sleep · Calm',
    duration: 'Watch',
    image: require('../../../assets/images/home/bk-meditation-bright.png'),
    accentColor: '#3D5A4C',
    route: 'GuidedVideoHome',
    routeParams: { library: 'meditation' },
    icon: 'leaf-outline',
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

export const HOME_MORE_MODALITIES = HOME_MODALITIES.filter(
  (m) =>
    m.id === 'guided' ||
    m.id === 'yoga_videos' ||
    m.id === 'stretch_videos' ||
    m.id === 'workout_videos' ||
    m.id === 'bk_meditation_videos'
)
