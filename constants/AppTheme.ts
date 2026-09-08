/**
 * Praani — unified design system.
 * Hub/browse: AppTheme.hub · Sessions: AppTheme.dark
 */

export const AppThemeColors = {
  brand: {
    // Collapsed onto Praani primary (#2E5E4E) — Wave 1 visual coherence.
    primary: '#2E5E4E',
    primaryDark: '#1F4C3F',
    sound: '#2E5E4E',
    meditate: '#2E5E4E',
    breathe: '#2E5E4E',
    yoga: '#2E5E4E',
    legacyPurple: '#2E5E4E',
  },
  modality: {
    yoga: '#2E5E4E',
    breathe: '#2E5E4E',
    meditate: '#2E5E4E',
    sound: '#2E5E4E',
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

/** Dark evening hub — Home, Yoga, Meditate, Breathe, Sound (matches Praani forest studio) */
const hubDark = {
  appBackground: '#0B1412',
  canvas: '#0B1412',
  cardBackground: '#121A18',
  surface: '#121A18',
  surfaceMuted: '#1A2622',
  border: 'rgba(251, 246, 236, 0.12)',
  borderLight: 'rgba(251, 246, 236, 0.08)',
  separator: 'rgba(251, 246, 236, 0.08)',
  text: '#FBF6EC',
  textPrimary: '#FBF6EC',
  textSecondary: 'rgba(251, 246, 236, 0.74)',
  textMuted: 'rgba(251, 246, 236, 0.46)',
  accent: '#4ADE80',
  accentSoft: 'rgba(30, 107, 87, 0.22)',
  accentLight: 'rgba(30, 107, 87, 0.14)',
  accentMuted: '#3D8F75',
  journeyGold: '#C5D5C8',
  success: '#3D8F75',
  successSoft: 'rgba(61, 143, 117, 0.18)',
  warning: '#C4896A',
  warningSoft: 'rgba(196, 137, 106, 0.16)',
  rest: '#3D5A4C',
  transition: '#2A4A40',
  shadow: 'rgba(0, 0, 0, 0.4)',
  overlay: 'rgba(11, 20, 18, 0.8)',
  typography,
  shadows,
  radius,
  spacing,
  category: {
    seated: '#2E5E4E',
    standing: '#2E5E4E',
    arm_leg_support: '#3D8F75',
    supine: '#2A5A4A',
    prone: '#4A7A68',
    arm_balance_and_inversion: '#0E2A24',
  } as Record<string, string>,
  difficulty: {
    beginner: '#2E5E4E',
    intermediate: '#3D8F75',
    expert: '#0E2A24',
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
  journeyGold: '#C5D5C8',
  success: '#2E5E4E',
  successSoft: '#E8F5EE',
  warning: '#C4896A',
  warningSoft: '#F8EDE6',
  rest: '#3D5A4C',
  transition: '#2A4A40',
  shadow: 'rgba(28, 25, 23, 0.08)',
  overlay: 'rgba(28, 25, 23, 0.45)',
  typography,
  shadows,
  radius,
  spacing,
  category: {
    seated: '#2E5E4E',
    standing: '#2E5E4E',
    arm_leg_support: '#3D8F75',
    supine: '#2A5A4A',
    prone: '#4A7A68',
    arm_balance_and_inversion: '#0E2A24',
  } as Record<string, string>,
  difficulty: {
    beginner: '#2E5E4E',
    intermediate: '#3D8F75',
    expert: '#0E2A24',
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
  accent: '#4ADE80',
  accentTeal: '#3D8F75',
  accentPurple: '#2A5A4A',
  accentSoft: 'rgba(30, 107, 87, 0.22)',
  accentLight: 'rgba(30, 107, 87, 0.14)',
  phase: {
    inhale: '#2E5E4E',
    hold: '#4ADE80',
    exhale: '#3D8F75',
  },
} as const

/** Immersive studio session screens */
const darkSession = {
  background: '#0B1412',
  canvas: '#0B1412',
  surface: '#121A18',
  surfaceElevated: '#1A2622',
  text: '#FBF6EC',
  textSecondary: 'rgba(251, 246, 236, 0.74)',
  textMuted: 'rgba(251, 246, 236, 0.46)',
  accent: '#4ADE80',
  accentTeal: '#3D8F75',
  accentPurple: '#2A5A4A',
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
