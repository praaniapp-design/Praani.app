import { BreatheSessionTheme } from './BreatheSessionTheme'

/** Passive listen player + hub accent (indigo/violet, aligned with home meditation hero). */
export const ListenSessionTheme = {
  accent: '#5B4FCF',
  bg: BreatheSessionTheme.bg,
  scrim: 'rgba(5, 12, 26, 0.55)',
  scrimStrong: 'rgba(5, 12, 26, 0.72)',
  fallbackBg: BreatheSessionTheme.bg,

  orbColor: BreatheSessionTheme.orbColor[1],
  orbGlow: BreatheSessionTheme.orbGlow[1],
  rippleColor: BreatheSessionTheme.rippleColor[1],
  petalColor: BreatheSessionTheme.phasePetal[1],

  text: BreatheSessionTheme.text,
  textMuted: BreatheSessionTheme.textMuted,
  playAccent: BreatheSessionTheme.accentTeal,
} as const
