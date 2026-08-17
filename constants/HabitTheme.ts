import { hubDark } from '../constants/AppTheme'
import type { HabitColorKey } from '../redux/habitsSlice'

export const HabitTheme = {
  bg: hubDark.appBackground,
  bgElevated: '#0E2A24',
  card: 'rgba(251, 246, 236, 0.045)',
  cardElevated: 'rgba(251, 246, 236, 0.07)',
  cardBorder: 'rgba(251, 246, 236, 0.1)',
  cardBorderStrong: 'rgba(251, 246, 236, 0.16)',
  text: hubDark.text,
  textSecondary: hubDark.textSecondary,
  textMuted: hubDark.textMuted,
  accent: hubDark.accent,
  accentSoft: 'rgba(30, 107, 87, 0.22)',
  accentGlow: 'rgba(74, 222, 128, 0.28)',
  success: hubDark.success,
  hairline: 'rgba(251, 246, 236, 0.08)',
  gradientCard: ['rgba(18, 38, 34, 0.95)', 'rgba(11, 20, 18, 0.98)'] as const,
  gradientAccent: ['rgba(30, 107, 87, 0.28)', 'rgba(30, 107, 87, 0.04)'] as const,
} as const

export const HABIT_COLOR_MAP: Record<HabitColorKey, string> = {
  accent: hubDark.accent,
  accentMuted: hubDark.accentMuted,
  journeyGold: hubDark.journeyGold,
  rest: hubDark.rest,
  transition: hubDark.transition,
}

export function habitColorSoft(hex: string, alpha = '26'): string {
  // alpha hex append for soft wells (e.g. 26 ≈ 15%)
  if (hex.startsWith('#') && hex.length === 7) return `${hex}${alpha}`
  return hex
}
