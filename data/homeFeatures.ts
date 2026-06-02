import { ImageSourcePropType } from 'react-native'
import type { MainStackParamList } from '../types'

export type HomeFeatureRoute = keyof Pick<
  MainStackParamList,
  'BreathingScreen' | 'YogaHome' | 'MeditoHome'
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
  subtitle: 'Deep calm · better sleep',
  image: require('../assets/images/home/home-meditation-hero.webp'),
  route: 'MeditoHome',
  accentColor: '#5B4FCF',
  ctaLabel: 'Browse sessions',
}

export const HOME_FEATURE_ROW: HomeFeature[] = [
  {
    id: 'breathe',
    title: 'Breathe',
    subtitle: '2-minute reset',
    image: require('../assets/images/home/home-breathe-portrait.webp'),
    route: 'BreathingScreen',
    accentColor: '#0D9488',
    ctaLabel: 'Start',
  },
  {
    id: 'yoga',
    title: 'Yoga',
    subtitle: 'Desk-friendly',
    image: require('../assets/images/home/home-yoga-portrait.webp'),
    route: 'YogaHome',
    accentColor: '#2563EB',
    ctaLabel: 'Explore',
  },
]

export const HOME_FEATURES: HomeFeature[] = [HOME_FEATURE_HERO, ...HOME_FEATURE_ROW]
