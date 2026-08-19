import { BreatheSessionTheme } from './BreatheSessionTheme'
import { PraaniTheme } from './HomeStudioTheme'

/** Passive listen player + hub accent — forest/cream, same as Praani home. */
export const ListenSessionTheme = {
  accent: PraaniTheme.primary,
  bg: BreatheSessionTheme.bg,
  /** Lighter overlay when session cover art is visible behind the orb. */
  scrimWithCover: 'rgba(26, 43, 37, 0.12)',
  scrim: 'rgba(26, 43, 37, 0.2)',
  scrimStrong: 'rgba(26, 43, 37, 0.28)',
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
