import { PraaniTheme } from './HomeStudioTheme'

const YogaTheme = {
  appBackground: PraaniTheme.canvas,
  canvas: PraaniTheme.canvas,
  surface: PraaniTheme.card,
  surfaceMuted: PraaniTheme.primaryLight,
  cardBackground: PraaniTheme.card,
  borderLight: PraaniTheme.border,
  border: PraaniTheme.border,
  separator: PraaniTheme.border,
  text: PraaniTheme.ink,
  textPrimary: PraaniTheme.ink,
  textSecondary: PraaniTheme.sub,
  textMuted: PraaniTheme.muted,
  accent: PraaniTheme.primary,
  accentLight: PraaniTheme.primaryLight,
  accentSoft: 'rgba(143,209,168,0.12)',
  accentMuted: 'rgba(143,209,168,0.18)',
  success: PraaniTheme.primary,
  warning: PraaniTheme.sub,
  warningSoft: PraaniTheme.primaryLight,
  journeyGold: PraaniTheme.primary,
  transition: PraaniTheme.primary,
  rest: PraaniTheme.sub,
  difficulty: {
    beginner: PraaniTheme.primary,
    intermediate: PraaniTheme.primary,
    advanced: PraaniTheme.primary,
  },
  radius: {
    sm: 12,
    md: 16,
    lg: PraaniTheme.radius.card,
    pill: 999,
  },
  spacing: {
    xs: 6,
    sm: PraaniTheme.spacing.sm,
    md: PraaniTheme.spacing.md,
    lg: PraaniTheme.spacing.xl,
  },
  overlay: 'rgba(26, 43, 37, 0.45)',
  shadows: {
    card: {
      shadowColor: PraaniTheme.shadowCard.shadowColor,
      shadowOffset: PraaniTheme.shadowCard.shadowOffset,
      shadowOpacity: PraaniTheme.shadowCard.shadowOpacity,
      shadowRadius: PraaniTheme.shadowCard.shadowRadius,
      elevation: PraaniTheme.shadowCard.elevation,
    },
  },
  session: {
    progressGap: 18,
  },
} as const

export default YogaTheme
