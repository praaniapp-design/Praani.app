import Theme from './theme'
const T = Theme.color
/**
 * Praani Studio Home — Evergreen Night (derived from constants/theme.ts).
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
  canvas: T.bg,
  cream: T.surface,
  muted: T.elevated,

  // Brand color mapping (existing code expects "leaf" to be the accent)
  forest: T.accent,
  forestDeep: T.accentDeep,
  leaf: T.accent,

  // Text
  ink: T.textPrimary,
  accent: T.accent,
  textPrimary: T.textPrimary,
  textSecondary: T.textSecondary,
  textMuted: T.textMuted,

  // Glass / borders for subtle depth
  glassBorder: T.hairline,
  glassSurface: T.chip,

  // Accent lines / glows
  accentGlow: T.sphereGlow,
  accentWash: T.accentSoft,
  accentLine: T.hairline,
  playGradient: [T.accent, '#6FB48C'] as const,

  heroHeight: 288,
  cardRadius: 24,
  pillRadius: 12,

  modality: {
    yoga: T.accent,
    breathe: T.accent,
    meditate: T.accent,
  },

  ring: {
    track: T.elevated,
    fill: T.accent,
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
  canvas: T.bg,
  card: T.surface,
  primary: T.accent,
  primaryLight: T.elevated,
  ink: T.textPrimary,
  // Darkened for WCAG AA (≥4.5:1) on canvas #FFFBF6 and white cards.
  sub: T.textSecondary,
  muted: T.textMuted,
  border: T.hairline,
  shadow: 'rgba(0,0,0,0.35)',
  radius: {
    card: 24,
    pill: 18,
    button: 14,
    nav: 24,
  },
  shadowHero: {
    shadowColor: '#050A08',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 32,
    elevation: 6,
  },
  shadowCard: {
    shadowColor: '#050A08',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  softCard: {
    shadowColor: '#050A08',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.07,
    shadowRadius: 22,
    elevation: 2,
  },
  /** Hairline Moment-style border — prefer over busy 1px frames */
  line: T.hairline,
  chip: T.chip,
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
  danger: T.danger,
  dangerSoft: 'rgba(242,160,151,0.14)',
} as const
