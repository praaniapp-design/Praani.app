/**
 * Praani day palette, the single source of truth for browsing, reading and buying screens.
 * Immersive sessions, sleep and cards drawn over photos use constants/night/theme.ts.
 * Contrast (WCAG AA) on bg #F6F8F5: textPrimary 15:1, textSecondary 6.4:1, textMuted 4.9:1,
 * accent 6:1, warm 5.2:1.
 */
export const Theme = {
  fonts: {
    display: 'Fraunces_400Regular',
    displayMedium: 'Fraunces_500Medium',
    displayItalic: 'Fraunces_400Regular_Italic',
    text: 'Inter_400Regular',
    textMedium: 'Inter_500Medium',
    textSemiBold: 'Inter_600SemiBold',
  },
  color: {
    bg: '#F6F8F5',
    bgAlt: '#EDF2ED',
    surface: '#FFFFFF',
    elevated: '#EAF1EB',
    hairline: 'rgba(16,48,36,0.10)',
    border: 'rgba(16,48,36,0.18)',
    textPrimary: '#10271E',
    textSecondary: '#4A5E55',
    textMuted: '#5C6F66',
    accent: '#1B6B4D',
    accentDeep: '#12503A',
    accentSoft: 'rgba(27,107,77,0.10)',
    onAccent: '#FFFFFF',
    success: '#1B6B4D',
    warm: '#8A5A12',
    danger: '#B3362B',
    sphereGlow: 'rgba(27,107,77,0.18)',
    scrim: 'rgba(9,24,18,0.48)',
    chip: 'rgba(16,48,36,0.05)',
  },
  gradient: {
    atmosphere: ['#E3EFE6', '#F6F8F5'] as const,
    sphere: ['#E6F2E9', '#9CC7AE', '#3F6F58', '#16302A'] as const,
    accent: ['#1F7857', '#175F44'] as const,
  },
  radius: { card: 22, pill: 999, sheet: 28, button: 16 },
  type: {
    h1: { fontSize: 34, lineHeight: 38 },
    h2: { fontSize: 28, lineHeight: 32 },
    h3: { fontSize: 20, lineHeight: 25 },
    price: { fontSize: 44, lineHeight: 48 },
    body: { fontSize: 15, lineHeight: 22 },
    small: { fontSize: 14, lineHeight: 20 },
    eyebrow: { fontSize: 11, letterSpacing: 1.5, fontWeight: '600' as const },
  },
  motion: {
    easeOut: 'cubic-bezier(.22,1,.36,1)',
    easeIdle: 'cubic-bezier(.65,0,.35,1)',
    entranceMs: 700,
    staggerMs: 80,
    rise: 14,
    sphereBreathMs: 8000,
    sphereScale: [0.94, 1.04] as const,
    pressScale: 0.96,
    pressMs: 180,
    screenMs: 360,
    fabPulseMs: 4000,
  },
  minTap: 44,
} as const

export type ThemeType = typeof Theme
export default Theme
