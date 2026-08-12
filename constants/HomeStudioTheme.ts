/** Design tokens for Premium Studio Home (marketing-grade landing). */
export const HomeStudioTheme = {
  canvas: '#05060C',
  accent: '#5CE1E6',
  accentGlow: 'rgba(92, 225, 230, 0.4)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
  glassSurface: 'rgba(255, 255, 255, 0.05)',
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.72)',
  textMuted: 'rgba(255, 255, 255, 0.45)',

  heroHeight: 288,
  cardRadius: 24,
  pillRadius: 20,

  modality: {
    yoga: '#1A6B4A',
    breathe: '#0D9488',
    meditate: '#5B4FCF',
  },

  ring: {
    track: 'rgba(255, 255, 255, 0.08)',
    fill: '#2DD4BF',
    size: 56,
    stroke: 5,
  },

  motion: {
    staggerMs: 70,
    entranceMs: 380,
    orbDriftMs: 12000,
    ctaGlowMs: 2400,
  },

  copy: {
    tagline: 'Feel better in minutes',
    heroTitle: 'Your morning reset',
    heroSub: '12 min · beginner-friendly flow',
    heroEyebrow: 'FEATURED PRACTICE',
    ctaLabel: 'Start daily flow',
    modalitySection: 'Choose your practice',
    modalitySub: 'Yoga · breath · meditation · habits',
    moreSection: 'Wellness library',
    moreSub: 'Guided videos · yoga courses',
    vitalEyebrow: 'TODAY',
  },
} as const
