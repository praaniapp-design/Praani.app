/**
 * Praani Studio Home — premium light tokens.
 *
 * Design system (locked):
 * - Canvas: #FFFBF6
 * - Card: #FFFFFF
 * - Primary: #2E5E4E
 * - Muted: #E8EDE9
 * - Text: #1A2B25
 * - Sub: #556B63 (WCAG AA on canvas)
 * - Radius: 24 (cards), 12 (pills/buttons)
 * - Shadow: 0 8 24 rgba(26,43,37,0.06)
 */
export const HomeStudioTheme = {
  // Surfaces
  canvas: '#FFFBF6',
  cream: '#FFFFFF',
  muted: '#E8EDE9',

  // Brand color mapping (existing code expects "leaf" to be the accent)
  forest: '#2E5E4E',
  forestDeep: '#1F4C3F',
  leaf: '#2E5E4E',

  // Text
  ink: '#1A2B25',
  accent: '#2E5E4E',
  textPrimary: '#1A2B25',
  textSecondary: '#556B63',
  textMuted: 'rgba(26, 43, 37, 0.65)',

  // Glass / borders for subtle depth
  glassBorder: 'rgba(26, 43, 37, 0.10)',
  glassSurface: 'rgba(255, 255, 255, 0.72)',

  // Accent lines / glows
  accentGlow: 'rgba(46, 94, 78, 0.28)',
  accentWash: 'rgba(46, 94, 78, 0.12)',
  accentLine: 'rgba(46, 94, 78, 0.14)',
  playGradient: ['#2E5E4E', '#1F4C3F'] as const,

  heroHeight: 288,
  cardRadius: 24,
  pillRadius: 12,

  modality: {
    yoga: '#2E5E4E',
    breathe: '#2E5E4E',
    meditate: '#2E5E4E',
  },

  ring: {
    track: '#E8EDE9',
    fill: '#2E5E4E',
    size: 92,
    stroke: 6,
  },

  motion: {
    staggerMs: 70,
    entranceMs: 380,
    orbDriftMs: 12000,
    ctaGlowMs: 2400,
  },

  copy: {
    tagline: 'Feel better in minutes',
    /** First-90s hero promise — desk-day reset app. */
    appPromise: 'One Moment for right now.',
    dailyFlowEyebrow: "Today's plan",
    heroTitle: 'Your morning reset',
    heroSub: '12 min · beginner-friendly flow',
    heroEyebrow: 'FEATURED PRACTICE',
    ctaLabel: "Open today's plan",
    dailyFlowHelper:
      "Today's plan supports your day — not a second catalogue. Need ~90 sec now? Green Moment.",
    momentFabHelper: 'Moment · ~90 sec desk reset',
    inFlowCue: 'At your desk is fine.',
    softDoneTitle: 'You reset. Nice work.',
    softDoneWhisper: 'Keep Moments continuous — membership when you are ready.',
    softDoneAnother: 'Another Moment',
    softDoneContinue: 'Back to Home',
    modalitySection: 'Also on Home',
    modalitySub: 'Walk and modalities — Moment is the green button',
    videoLibraryTitle: 'Video library',
    videoLibrarySub: 'Yoga, stretch, workout, and meditation',
    mindToolsTitle: 'Clear your head',
    mindToolsSub: 'When something will not let go.',
    vitalEyebrow: 'TODAY',
  },
} as const

export const PraaniTheme = {
  canvas: '#FFFBF6',
  card: '#FFFFFF',
  primary: '#2E5E4E',
  primaryLight: '#E8EDE9',
  ink: '#1A2B25',
  // Darkened for WCAG AA (≥4.5:1) on canvas #FFFBF6 and white cards.
  sub: '#556B63',
  muted: '#5F7269',
  border: '#EAECE7',
  shadow: 'rgba(26, 43, 37, 0.06)',
  radius: {
    card: 24,
    pill: 18,
    button: 14,
    nav: 24,
  },
  shadowHero: {
    shadowColor: '#1A2B25',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 32,
    elevation: 6,
  },
  shadowCard: {
    shadowColor: '#1A2B25',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  softCard: {
    shadowColor: '#1A2B25',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.07,
    shadowRadius: 22,
    elevation: 2,
  },
  /** Hairline Moment-style border — prefer over busy 1px frames */
  line: 'rgba(26, 43, 37, 0.10)',
  chip: 'rgba(255, 255, 255, 0.66)',
  font: {
    heading: 'Fraunces',
    body: 'Inter',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
  },
  type: {
    display: { fontSize: 34, lineHeight: 40 },
    title: { fontSize: 28, lineHeight: 34 },
    heading: { fontSize: 18, lineHeight: 24 },
    body: { fontSize: 15, lineHeight: 22 },
    label: { fontSize: 12, lineHeight: 16 },
    caption: { fontSize: 11, lineHeight: 14 },
  },
  danger: '#B42318',
  dangerSoft: 'rgba(180, 35, 24, 0.12)',
} as const
