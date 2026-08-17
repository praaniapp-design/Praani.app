import { BreatheSessionTheme } from './BreatheSessionTheme'

/** Passive listen player + hub accent — forest/cream, same as Praani home. */
export const ListenSessionTheme = {
  accent: '#4ADE80',
  bg: BreatheSessionTheme.bg,
  /** Lighter overlay when session cover art is visible behind the orb. */
  scrimWithCover: 'rgba(11, 20, 18, 0.38)',
  scrim: 'rgba(11, 20, 18, 0.55)',
  scrimStrong: 'rgba(11, 20, 18, 0.72)',
  coverBlurIntensity: 22,
  fallbackBlurIntensity: 50,
  fallbackBg: BreatheSessionTheme.bg,

  orbColor: BreatheSessionTheme.orbColor[1],
  orbGlow: BreatheSessionTheme.orbGlow[1],
  rippleColor: BreatheSessionTheme.rippleColor[1],
  petalColor: BreatheSessionTheme.phasePetal[1],

  text: BreatheSessionTheme.text,
  textMuted: BreatheSessionTheme.textMuted,
  playAccent: BreatheSessionTheme.accentTeal,
} as const
