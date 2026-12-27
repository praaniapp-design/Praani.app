import { PraaniTheme } from './HomeStudioTheme'
import type { HabitColorKey } from '../redux/habitsSlice'

export const HabitTheme = {
  bg: PraaniTheme.canvas,
  bgElevated: '#EAF1EB',
  card: PraaniTheme.card,
  cardElevated: PraaniTheme.card,
  cardBorder: PraaniTheme.border,
  cardBorderStrong: PraaniTheme.border,
  text: PraaniTheme.ink,
  textSecondary: PraaniTheme.sub,
  textMuted: PraaniTheme.muted,
  accent: PraaniTheme.primary,
  accentSoft: 'rgba(27,107,77,0.084)',
  accentGlow: 'rgba(27,107,77,0.15)',
  success: PraaniTheme.primary,
  hairline: PraaniTheme.border,
  gradientCard: ['#FFFFFF', '#F3F7F3'] as const,
  gradientAccent: ['rgba(27,107,77,0.11)', 'rgba(27,107,77,0.021)'] as const,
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
