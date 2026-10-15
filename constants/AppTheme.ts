/**
 * Praani — unified design system.
 * Hub/browse: AppTheme.hub · Sessions: AppTheme.dark
 */

export const AppThemeColors = {
  brand: {
    // Collapsed onto Praani primary (#3F6F58) — Wave 1 visual coherence.
    primary: '#3F6F58',
    primaryDark: '#0B1411',
    sound: '#3F6F58',
    meditate: '#3F6F58',
    breathe: '#3F6F58',
    yoga: '#3F6F58',
    legacyPurple: '#3F6F58',
  },
  modality: {
    yoga: '#3F6F58',
    breathe: '#3F6F58',
    meditate: '#3F6F58',
    sound: '#3F6F58',
  },
} as const

const typography = {
  display: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.3 },
  heading: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.2 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
  },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodyBold: { fontSize: 15, fontWeight: '600' as const, lineHeight: 22 },
  caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  tag: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.4 },
  displaySerif: { fontSize: 32, letterSpacing: -0.5 },
  heroSerif: { fontSize: 42, letterSpacing: -1.2 },
} as const

const shadows = {
  card: {
    shadowColor: '#EEF3EE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  sheet: {
    shadowColor: '#EEF3EE',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
} as const

const radius = { sm: 10, md: 14, lg: 20, pill: 999 } as const
const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const

/** Dark evening hub — Home, Yoga, Meditate, Breathe, Sound (matches Praani forest studio) */
const hubDark = {
  appBackground: '#0B1411',
  canvas: '#0B1411',
  cardBackground: '#14231D',
  surface: '#14231D',
  surfaceMuted: '#1B2E26',
  border: 'rgba(251, 246, 236, 0.12)',
  borderLight: 'rgba(251, 246, 236, 0.08)',
  separator: 'rgba(251, 246, 236, 0.08)',
  text: '#EEF3EE',
  textPrimary: '#EEF3EE',
  textSecondary: 'rgba(251, 246, 236, 0.74)',
  textMuted: 'rgba(238, 243, 238, 0.6)',
  accent: '#8FD1A8',
  accentSoft: 'rgba(30, 107, 87, 0.22)',
  accentLight: 'rgba(30, 107, 87, 0.14)',
  accentMuted: '#3F6F58',
  journeyGold: '#E9C98B',
  success: '#3F6F58',
  successSoft: 'rgba(61, 143, 117, 0.18)',
  warning: '#E9C98B',
  warningSoft: 'rgba(196, 137, 106, 0.16)',
  rest: '#3F6F58',
  transition: '#1B2E26',
  shadow: 'rgba(0, 0, 0, 0.4)',
  overlay: 'rgba(11, 20, 18, 0.8)',
  typography,
  shadows,
  radius,
  spacing,
  category: {
    seated: '#3F6F58',
    standing: '#3F6F58',
    arm_leg_support: '#3F6F58',
    supine: '#3F6F58',
    prone: '#3F6F58',
    arm_balance_and_inversion: '#0F1C17',
  } as Record<string, string>,
  difficulty: {
    beginner: '#3F6F58',
    intermediate: '#3F6F58',
    expert: '#0F1C17',
  } as Record<string, string>,
  session: {
    headerTop: 4,
    progressGap: 8,
    heroGap: 4,
    controlBottom: 8,
  },
} as const

/** Warm editorial hub — kept for reference / legacy */
const hubLight = {
  appBackground: '#0B1411',
  canvas: '#0B1411',
  cardBackground: '#14231D',
  surface: '#14231D',
  surfaceMuted: '#1B2E26',
  border: '#243A30',
  borderLight: '#243A30',
  separator: '#243A30',
  text: '#EEF3EE',
  textPrimary: '#EEF3EE',
  textSecondary: '#9DB0A6',
  textMuted: '#7E9389',
  accent: AppThemeColors.brand.primary,
  accentSoft: '#1B2E26',
  accentLight: '#1B2E26',
  accentMuted: '#8FD1A8',
  journeyGold: '#E9C98B',
  success: '#3F6F58',
  successSoft: '#1B2E26',
  warning: '#E9C98B',
  warningSoft: '#1B2E26',
  rest: '#3F6F58',
  transition: '#1B2E26',
  shadow: 'rgba(28, 25, 23, 0.08)',
  overlay: 'rgba(28, 25, 23, 0.45)',
  typography,
  shadows,
  radius,
  spacing,
  category: {
    seated: '#3F6F58',
    standing: '#3F6F58',
    arm_leg_support: '#3F6F58',
    supine: '#3F6F58',
    prone: '#3F6F58',
    arm_balance_and_inversion: '#0F1C17',
  } as Record<string, string>,
  difficulty: {
    beginner: '#3F6F58',
    intermediate: '#3F6F58',
    expert: '#0F1C17',
  } as Record<string, string>,
  session: {
    headerTop: 4,
    progressGap: 8,
    heroGap: 4,
    controlBottom: 8,
  },
} as const

/** Breathe hub variant — evening base, forest phase accents */
const breatheHub = {
  ...hubDark,
  accent: '#8FD1A8',
  accentTeal: '#3F6F58',
  accentPurple: '#3F6F58',
  accentSoft: 'rgba(30, 107, 87, 0.22)',
  accentLight: 'rgba(30, 107, 87, 0.14)',
  phase: {
    inhale: '#3F6F58',
    hold: '#8FD1A8',
    exhale: '#3F6F58',
  },
} as const

/** Immersive studio session screens */
const darkSession = {
  background: '#0B1411',
  canvas: '#0B1411',
  surface: '#14231D',
  surfaceElevated: '#1B2E26',
  text: '#EEF3EE',
  textSecondary: 'rgba(251, 246, 236, 0.74)',
  textMuted: 'rgba(238, 243, 238, 0.6)',
  accent: '#8FD1A8',
  accentTeal: '#3F6F58',
  accentPurple: '#3F6F58',
  scrim: 'rgba(11, 20, 18, 0.55)',
  scrimStrong: 'rgba(11, 20, 18, 0.82)',
  border: 'rgba(251, 246, 236, 0.1)',
  glow: 'rgba(30, 107, 87, 0.45)',
  typography,
  radius,
  spacing,
} as const

const motion = {
  fadeIn: 380,
  fadeOut: 220,
  sheetEnter: 420,
  springFast: { damping: 18, stiffness: 220 },
  springBounce: { damping: 12, stiffness: 180 },
} as const

const legacyColors = {
  primary: AppThemeColors.brand.legacyPurple,
  purple900: '#3F6F58',
  purple500: '#3F6F58',
  white: '#14231D',
  gray100: '#EEF3EE',
  gray800: '#9DB0A6',
  gray900: '#243A30',
  gray950: '#14231D',
  gray975: '#0B1411',
  black: '#050A08',
}

const AppTheme = {
  colors: AppThemeColors,
  hub: hubDark,
  breatheHub,
  dark: darkSession,
  light: hubDark,
  motion,
  typography,
  shadows,
  radius,
  spacing,
  /** @deprecated Use AppTheme.hub — kept for Colors.ts consumers */
  legacy: {
    light: {
      text: '#EEF3EE',
      background: '#0B1411',
      tabIconDefault: '#ccc',
      ...legacyColors,
      primary: legacyColors.primary,
      tint: legacyColors.primary,
      completedBackground: legacyColors.primary,
      completedPrimary: legacyColors.white,
      navBarBackground: '#0F1C17',
    },
    dark: {
      text: legacyColors.white,
      background: '#0B1411',
      tabIconDefault: '#ccc',
      ...legacyColors,
      primary: legacyColors.primary,
      tint: legacyColors.primary,
      surfaceElevated: legacyColors.gray950,
      completedBackground: legacyColors.gray900,
      completedPrimary: legacyColors.purple500,
      navBarBackground: '#0F1C17',
    },
  },
} as const

export default AppTheme
export { hubLight, hubDark, breatheHub, darkSession, motion, typography, shadows, radius, spacing }
