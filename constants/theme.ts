/**
 * Praani — single source of truth for the app theme: "Evergreen Night".
 * Every surface (Home, Explore, Membership, You, Sounds, onboarding, programs,
 * modals, sheets, loading) consumes these tokens. No light screens.
 * Contrast (WCAG AA on bg #0B1411): textPrimary 16.9:1, textSecondary 8.3:1,
 * textMuted 5.0:1, accent 10.6:1.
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
    bg: '#0B1411',
    bgAlt: '#0F1C17',
    surface: '#14231D',
    elevated: '#1B2E26',
    hairline: 'rgba(220,235,225,0.10)',
    border: 'rgba(220,235,225,0.14)',
    textPrimary: '#EEF3EE',
    textSecondary: '#9DB0A6',
    textMuted: '#869A90',
    accent: '#8FD1A8',
    accentDeep: '#3F6F58',
    accentSoft: 'rgba(143,209,168,0.14)',
    onAccent: '#0B1411',
    success: '#A8D88F',
    warm: '#E9C98B',
    danger: '#F2A097',
    sphereGlow: 'rgba(143,209,168,0.28)',
    scrim: 'rgba(5,10,8,0.72)',
    chip: 'rgba(238,243,238,0.06)',
  },
  gradient: {
    atmosphere: ['#1D3A2E', '#0B1411'] as const,
    sphere: ['#E6F2E9', '#9CC7AE', '#3F6F58', '#16302A'] as const,
    accent: ['#8FD1A8', '#6FB48C'] as const,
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
