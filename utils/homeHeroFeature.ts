import type { HomeFeature } from '../data/homeFeatures'
import { HOME_FEATURE_HERO } from '../data/homeFeatures'

export const HOME_HERO_SLIDES: HomeFeature[] = [
  {
    id: 'yoga-hero',
    title: 'Yoga',
    subtitle: 'Desk yoga · 10 min at your chair',
    image: require('../assets/images/home/home-yoga.webp'),
    route: 'YogaHome',
    accentColor: '#1A6B4A',
    ctaLabel: 'Explore yoga',
  },
  {
    id: 'breathe-hero',
    title: 'Breathe',
    subtitle: '14 techniques · 60 sec to 5 min',
    image: require('../assets/images/home/home-breathe.webp'),
    route: 'BreathingScreen',
    accentColor: '#0D9488',
    ctaLabel: 'Open breathe studio',
  },
  {
    id: 'meditate-hero',
    title: 'Meditation',
    subtitle: 'Binaural audio · focus, calm & sleep',
    image: require('../assets/images/home/home-meditation-hero.webp'),
    route: 'MeditoHome',
    accentColor: '#5B4FCF',
    ctaLabel: 'Browse sessions',
  },
]

/** Start on a different slide each day so it does not always open on Yoga. */
export function getInitialHeroSlideIndex(): number {
  const day = new Date().getDate()
  const hour = new Date().getHours()
  return (day + hour) % HOME_HERO_SLIDES.length
}

/** Eyebrow label for hero tile by featured modality */
export function getHomeHeroEyebrow(feature: HomeFeature): string {
  if (feature.id.includes('breathe') || feature.route === 'BreathingScreen') {
    return 'Breathwork'
  }
  if (feature.id.includes('yoga') || feature.route === 'YogaHome') {
    return 'Desk yoga'
  }
  return 'Guided audio'
}
