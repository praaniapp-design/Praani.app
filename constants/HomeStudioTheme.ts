/**
 * Praani home — forest + cream.
 * Icon field #1E6B57 · monogram cream #FBF6EC. No cyan, no gold.
 */
export const HomeStudioTheme = {
  canvas: '#0B1412',
  forest: '#1E6B57',
  forestDeep: '#0E2A24',
  cream: '#FBF6EC',
  ink: '#12241F',
  leaf: '#4ADE80',

  /** Cream for titles on dark. Leaf for labels, links, and primary buttons. */
  accent: '#FBF6EC',
  accentGlow: 'rgba(74, 222, 128, 0.42)',
  accentWash: 'rgba(30, 107, 87, 0.32)',
  accentLine: 'rgba(251, 246, 236, 0.28)',
  playGradient: ['#4ADE80', '#1E6B57'] as const,

  glassBorder: 'rgba(251, 246, 236, 0.12)',
  glassSurface: 'rgba(251, 246, 236, 0.06)',
  textPrimary: '#FBF6EC',
  textSecondary: 'rgba(251, 246, 236, 0.74)',
  textMuted: 'rgba(251, 246, 236, 0.46)',

  heroHeight: 288,
  cardRadius: 24,
  pillRadius: 20,

  modality: {
    yoga: '#1A6B4A',
    breathe: '#1E6B57',
    meditate: '#3D5A4C',
  },

  ring: {
    track: 'rgba(251, 246, 236, 0.12)',
    fill: '#4ADE80',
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
    moreSub: 'Guided · yoga · stretch · workout · meditation',
    vitalEyebrow: 'TODAY',
  },
} as const
