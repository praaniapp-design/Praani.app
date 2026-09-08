import { ImageSourcePropType } from 'react-native'
import type { MainStackParamList } from '../types'

export type HomeFeatureRoute = keyof Pick<
  MainStackParamList,
  'BreathingScreen' | 'YogaHome' | 'MeditoHome' | 'SoundTherapy'
>

export interface HomeFeature {
  id: string
  title: string
  subtitle: string
  image: ImageSourcePropType
  route: HomeFeatureRoute
  accentColor: string
  ctaLabel: string
}

export const HOME_FEATURE_HERO: HomeFeature = {
  id: 'meditation',
  title: 'Meditation',
  subtitle: 'Private studio sessions · deep calm',
  image: require('../assets/images/home/home-meditation-hero.webp'),
  route: 'MeditoHome',
  accentColor: '#2E5E4E',
  ctaLabel: 'Enter studio',
}

export const HOME_FEATURE_ROW: HomeFeature[] = [
  {
    id: 'breathe',
    title: 'Breathe',
    subtitle: 'Calm in 2 minutes',
    image: require('../assets/images/home/home-breathe-portrait.webp'),
    route: 'BreathingScreen',
    accentColor: '#2E5E4E',
    ctaLabel: 'Start',
  },
  {
    id: 'yoga',
    title: 'Yoga',
    subtitle: 'Morning yoga · at home',
    image: require('../assets/images/home/home-yoga-portrait.webp'),
    route: 'YogaHome',
    accentColor: '#2E5E4E',
    ctaLabel: 'Explore',
  },
  {
    id: 'sound',
    title: 'Sound',
    subtitle: 'Binaural focus protocols',
    image: require('../assets/images/meditate3.jpg'),
    route: 'SoundTherapy',
    accentColor: '#2E5E4E',
    ctaLabel: 'Listen',
  },
]

export const HOME_FEATURES: HomeFeature[] = [HOME_FEATURE_HERO, ...HOME_FEATURE_ROW]
