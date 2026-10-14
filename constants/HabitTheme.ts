import { PraaniTheme } from './HomeStudioTheme'
import type { HabitColorKey } from '../redux/habitsSlice'

export const HabitTheme = {
  bg: PraaniTheme.canvas,
  bgElevated: '#1B2E26',
  card: PraaniTheme.card,
  cardElevated: PraaniTheme.card,
  cardBorder: PraaniTheme.border,
  cardBorderStrong: PraaniTheme.border,
  text: PraaniTheme.ink,
  textSecondary: PraaniTheme.sub,
  textMuted: PraaniTheme.muted,
  accent: PraaniTheme.primary,
  accentSoft: 'rgba(143,209,168,0.12)',
  accentGlow: 'rgba(143,209,168,0.22)',
  success: PraaniTheme.primary,
  hairline: PraaniTheme.border,
  gradientCard: ['#172821', '#121F1A'] as const,
  gradientAccent: ['rgba(143,209,168,0.16)', 'rgba(143,209,168,0.03)'] as const,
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
