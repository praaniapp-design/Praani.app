import { hubDark } from '../constants/AppTheme'
import type { HabitColorKey } from '../redux/habitsSlice'

export const HabitTheme = {
  bg: hubDark.appBackground,
  bgElevated: '#0F1420',
  card: 'rgba(255,255,255,0.045)',
  cardElevated: 'rgba(255,255,255,0.07)',
  cardBorder: 'rgba(255,255,255,0.08)',
  cardBorderStrong: 'rgba(255,255,255,0.14)',
  text: hubDark.text,
  textSecondary: hubDark.textSecondary,
  textMuted: hubDark.textMuted,
  accent: hubDark.accent,
  accentSoft: 'rgba(92,225,230,0.14)',
  accentGlow: 'rgba(92,225,230,0.28)',
  success: hubDark.success,
  hairline: 'rgba(255,255,255,0.06)',
  gradientCard: ['rgba(24, 30, 46, 0.95)', 'rgba(12, 16, 26, 0.98)'] as const,
  gradientAccent: ['rgba(92,225,230,0.22)', 'rgba(92,225,230,0.04)'] as const,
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
