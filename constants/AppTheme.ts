/**
 * Hey Linda — unified design system (studio upgrade).
 * Hub/browse: AppTheme.hub · Sessions: AppTheme.dark
 */

export const AppThemeColors = {
  brand: {
    primary: '#1A6B4A',
    primaryDark: '#0F4C35',
    sound: '#7B5EA7',
    meditate: '#5B4FCF',
    breathe: '#1A6B9A',
    yoga: '#D4952B',
    legacyPurple: '#463FB0',
  },
  modality: {
    yoga: '#1A6B4A',
    breathe: '#0D9488',
    meditate: '#5B4FCF',
    sound: '#7B5EA7',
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
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  sheet: {
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
} as const

const radius = { sm: 10, md: 14, lg: 20, pill: 999 } as const
const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const

/** Dark evening hub — Home, Yoga, Meditate, Breathe, Sound (matches evening Home) */
const hubDark = {
  appBackground: '#0A0B14',
  canvas: '#0A0B14',
  cardBackground: '#121826',
  surface: '#121826',
  surfaceMuted: '#1A2235',
  border: 'rgba(255, 255, 255, 0.1)',
  borderLight: 'rgba(255, 255, 255, 0.08)',
  separator: 'rgba(255, 255, 255, 0.08)',
  text: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1B5',
  textMuted: '#8A8FA3',
  accent: '#5CE1E6',
  accentSoft: 'rgba(92, 225, 230, 0.15)',
  accentLight: 'rgba(92, 225, 230, 0.10)',
  accentMuted: '#2DD4BF',
  journeyGold: '#D4952B',
  success: '#2DD4BF',
  successSoft: 'rgba(45, 212, 191, 0.15)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.15)',
  rest: '#6B8FEE',
  transition: '#A78BFA',
  shadow: 'rgba(0, 0, 0, 0.4)',
  overlay: 'rgba(10, 11, 20, 0.8)',
  typography,
  shadows,
  radius,
  spacing,
  category: {
    seated: '#1A6B4A',
    standing: '#1A6B4A',
    arm_leg_support: '#0D9488',
    supine: '#7C3AED',
    prone: '#D97706',
    arm_balance_and_inversion: '#DC2626',
  } as Record<string, string>,
  difficulty: {
    beginner: '#1A6B4A',
    intermediate: '#0D9488',
    expert: '#B45309',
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
  appBackground: '#FDFAF6',
  canvas: '#FDFAF6',
  cardBackground: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F5F0EB',
  border: '#EDE8E3',
  borderLight: '#EDE8E3',
  separator: '#EDE8E3',
  text: '#1C1917',
  textPrimary: '#1C1917',
  textSecondary: '#6B6560',
  textMuted: '#9E9893',
  accent: AppThemeColors.brand.primary,
  accentSoft: '#E8F5EE',
  accentLight: '#E8F5EE',
  accentMuted: '#7AB89A',
  journeyGold: '#D4952B',
  success: '#0F766E',
  successSoft: '#ECFDF5',
  warning: '#B45309',
  warningSoft: '#FFFBEB',
  rest: '#60A5FA',
  transition: '#7C3AED',
  shadow: 'rgba(28, 25, 23, 0.08)',
  overlay: 'rgba(28, 25, 23, 0.45)',
  typography,
  shadows,
  radius,
  spacing,
  category: {
    seated: '#1A6B4A',
    standing: '#1A6B4A',
    arm_leg_support: '#0D9488',
    supine: '#7C3AED',
    prone: '#D97706',
    arm_balance_and_inversion: '#DC2626',
  } as Record<string, string>,
  difficulty: {
    beginner: '#1A6B4A',
    intermediate: '#0D9488',
    expert: '#B45309',
  } as Record<string, string>,
  session: {
    headerTop: 4,
    progressGap: 8,
    heroGap: 4,
    controlBottom: 8,
  },
} as const

/** Breathe hub variant — evening base, breathe phase accents */
const breatheHub = {
  ...hubDark,
  accent: '#5CE1E6',
  accentTeal: '#0D9488',
  accentPurple: '#A78BFA',
  accentSoft: 'rgba(92, 225, 230, 0.15)',
  accentLight: 'rgba(92, 225, 230, 0.10)',
  phase: {
    inhale: '#0D9488',
    hold: '#5CE1E6',
    exhale: '#A78BFA',
  },
} as const

/** Immersive studio session screens */
const darkSession = {
  background: '#0A0E1A',
  canvas: '#0A0E1A',
  surface: '#121826',
  surfaceElevated: '#1A2235',
  text: '#F8FAFC',
  textSecondary: 'rgba(248, 250, 252, 0.72)',
  textMuted: 'rgba(248, 250, 252, 0.48)',
  accent: '#6B8FEE',
  accentTeal: '#2DD4BF',
  accentPurple: '#A78BFA',
  scrim: 'rgba(10, 14, 26, 0.55)',
  scrimStrong: 'rgba(10, 14, 26, 0.82)',
  border: 'rgba(255, 255, 255, 0.1)',
  glow: 'rgba(107, 143, 238, 0.45)',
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
  purple900: '#4A5784',
  purple500: '#6F69C9',
  white: '#fff',
  gray100: '#F2F2F2',
  gray800: '#5D5D5D',
  gray900: '#333333',
  gray950: '#1e1e1e',
  gray975: '#121212',
  black: '#000',
}

const AppTheme = {
  colors: AppThemeColors,
  hub: hubDark,
  breatheHub,
  dark: darkSession,
  light: hubLight,
  motion,
  typography,
  shadows,
  radius,
  spacing,
  /** @deprecated Use AppTheme.hub — kept for Colors.ts consumers */
  legacy: {
    light: {
      text: legacyColors.gray900,
      background: legacyColors.gray100,
      tabIconDefault: '#ccc',
      ...legacyColors,
      primary: legacyColors.primary,
      tint: legacyColors.primary,
      completedBackground: legacyColors.primary,
      completedPrimary: legacyColors.white,
      navBarBackground: legacyColors.white,
    },
    dark: {
      text: legacyColors.white,
      background: legacyColors.gray900,
      tabIconDefault: '#ccc',
      ...legacyColors,
      primary: legacyColors.primary,
      tint: legacyColors.primary,
      surfaceElevated: legacyColors.gray950,
      completedBackground: legacyColors.gray900,
      completedPrimary: legacyColors.purple500,
      navBarBackground: legacyColors.gray975,
    },
  },
} as const

export default AppTheme
export { hubLight, hubDark, breatheHub, darkSession, motion, typography, shadows, radius, spacing }
