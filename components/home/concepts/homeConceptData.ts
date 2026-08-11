import type { ImageSourcePropType } from 'react-native'
import type { MainStackParamList } from '../../../types'

export type HomeModalityId = 'yoga' | 'breathe' | 'meditate' | 'habits'

export type HomeModalityConfig = {
  id: HomeModalityId
  title: string
  subtitle: string
  duration: string
  image: ImageSourcePropType
  accentColor: string
  route: keyof Pick<
    MainStackParamList,
    'YogaHome' | 'BreathingScreen' | 'MeditoHome' | 'HabitsHome'
  >
  icon:
    | 'body-outline'
    | 'ellipse-outline'
    | 'play-circle-outline'
    | 'checkmark-done-outline'
}

export const HOME_MODALITIES: HomeModalityConfig[] = [
  {
    id: 'yoga',
    title: 'Yoga',
    subtitle: 'Morning flow · at home',
    duration: '10 min',
    image: require('../../../assets/images/home/home-yoga-portrait.webp'),
    accentColor: '#1A6B4A',
    route: 'YogaHome',
    icon: 'body-outline',
  },
  {
    id: 'breathe',
    title: 'Breathe',
    subtitle: 'Calm in two minutes',
    duration: '2 min',
    image: require('../../../assets/images/home/home-breathe-portrait.webp'),
    accentColor: '#0D9488',
    route: 'BreathingScreen',
    icon: 'ellipse-outline',
  },
  {
    id: 'meditate',
    title: 'Meditate',
    subtitle: 'Private listen studio',
    duration: '10+ min',
    image: require('../../../assets/images/home/home-meditation-hero.webp'),
    accentColor: '#5B4FCF',
    route: 'MeditoHome',
    icon: 'play-circle-outline',
  },
  {
    id: 'habits',
    title: 'Habits',
    subtitle: 'Small daily consistency',
    duration: 'Daily',
    image: require('../../../assets/images/home/home-habits-portrait.png'),
    accentColor: '#D4952B',
    route: 'HabitsHome',
    icon: 'checkmark-done-outline',
  },
]
