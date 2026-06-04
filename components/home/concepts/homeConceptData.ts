import type { ImageSourcePropType } from 'react-native'
import type { MainStackParamList } from '../../../types'

export type HomeModalityId = 'yoga' | 'breathe' | 'meditate'

export type HomeModalityConfig = {
  id: HomeModalityId
  title: string
  subtitle: string
  duration: string
  image: ImageSourcePropType
  accentColor: string
  route: keyof Pick<MainStackParamList, 'YogaHome' | 'BreathingScreen' | 'MeditoHome'>
  icon: 'body-outline' | 'ellipse-outline' | 'play-circle-outline'
}

export const HOME_MODALITIES: HomeModalityConfig[] = [
  {
    id: 'yoga',
    title: 'Yoga',
    subtitle: 'Desk flows at your chair',
    duration: '10 min',
    image: require('../../../assets/images/home/home-yoga-portrait.webp'),
    accentColor: '#1A6B4A',
    route: 'YogaHome',
    icon: 'body-outline',
  },
  {
    id: 'breathe',
    title: 'Breathe',
    subtitle: 'Cortisol reset protocols',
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
]

export const CONCEPT_GALLERY_ITEMS = [
  {
    id: 'fitness' as const,
    route: 'HomeConceptFitness' as const,
    title: 'Readiness',
    tagline: 'Rings & activity tiles',
    description: 'Apple Fitness+ style — progress ring, one Start CTA, three modality tiles.',
    gradient: ['#E8F5EE', '#FDFAF6'],
    accent: '#0D9488',
  },
  {
    id: 'studio' as const,
    route: 'HomeConceptStudio' as const,
    title: 'Studio',
    tagline: 'Dark premium',
    description: 'Cinematic dark canvas — tall portrait cards and a floating Start bar.',
    gradient: ['#0A0E1A', '#1C1917'],
    accent: '#2DD4BF',
  },
  {
    id: 'editorial' as const,
    route: 'HomeConceptEditorial' as const,
    title: 'Editorial',
    tagline: 'Evening wellness · Live on Home',
    description:
      'Dark evening canvas — mood pills, glass prescription hero, studio listen card, yoga + breathe grid. Shipped as the main Home tab.',
    gradient: ['#0F1020', '#2A1B3D'],
    accent: '#5CE1E6',
  },
]
