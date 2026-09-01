import { PraaniTheme } from './HomeStudioTheme'
import type { HabitColorKey } from '../redux/habitsSlice'

export const HabitTheme = {
  bg: PraaniTheme.canvas,
  bgElevated: '#F7F2EB',
  card: PraaniTheme.card,
  cardElevated: PraaniTheme.card,
  cardBorder: PraaniTheme.border,
  cardBorderStrong: PraaniTheme.border,
  text: PraaniTheme.ink,
  textSecondary: PraaniTheme.sub,
  textMuted: PraaniTheme.muted,
  accent: PraaniTheme.primary,
  accentSoft: 'rgba(46, 94, 78, 0.12)',
  accentGlow: 'rgba(46, 94, 78, 0.22)',
  success: PraaniTheme.primary,
  hairline: PraaniTheme.border,
  gradientCard: ['#FFFFFF', '#F8F4EE'] as const,
  gradientAccent: ['rgba(46, 94, 78, 0.2)', 'rgba(46, 94, 78, 0.04)'] as const,
} as const

export const HABIT_COLOR_MAP: Record<HabitColorKey, string> = {
  accent: PraaniTheme.primary,
  accentMuted: PraaniTheme.sub,
  journeyGold: PraaniTheme.primary,
  rest: PraaniTheme.sub,
  transition: PraaniTheme.primary,
}

export function habitColorSoft(hex: string, alpha = '26'): string {
  // alpha hex append for soft wells (e.g. 26 ≈ 15%)
  if (hex.startsWith('#') && hex.length === 7) {
    return `${hex}${alpha}`
  }
  return hex
}
