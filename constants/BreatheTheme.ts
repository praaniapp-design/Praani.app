import { PraaniTheme } from './HomeStudioTheme'

const BreatheTheme = {
  appBackground: PraaniTheme.canvas,
  canvas: PraaniTheme.canvas,
  surface: PraaniTheme.card,
  cardBackground: PraaniTheme.card,
  borderLight: PraaniTheme.border,
  border: PraaniTheme.border,
  separator: PraaniTheme.border,
  text: PraaniTheme.ink,
  textPrimary: PraaniTheme.ink,
  textSecondary: PraaniTheme.sub,
  textMuted: PraaniTheme.muted,
  accent: PraaniTheme.primary,
  accentPurple: '#6B4E9B',
  accentSoft: 'rgba(143,209,168,0.12)',
  success: PraaniTheme.primary,
  warning: PraaniTheme.sub,
  /** Rhythm preview + session phase tints */
  phase: {
    inhale: PraaniTheme.primary,
    hold: '#4ADE80',
    exhale: '#3D8F75',
  },
  radius: {
    sm: 12,
    md: 16,
    lg: PraaniTheme.radius.card,
    pill: 999,
  },
  spacing: {
    sm: PraaniTheme.spacing.sm,
    md: PraaniTheme.spacing.md,
    lg: PraaniTheme.spacing.xl,
  },
  shadows: {
    card: {
      shadowColor: PraaniTheme.shadowCard.shadowColor,
      shadowOffset: PraaniTheme.shadowCard.shadowOffset,
      shadowOpacity: PraaniTheme.shadowCard.shadowOpacity,
      shadowRadius: PraaniTheme.shadowCard.shadowRadius,
      elevation: PraaniTheme.shadowCard.elevation,
    },
  },
} as const

export default BreatheTheme
