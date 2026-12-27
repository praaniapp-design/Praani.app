import { BreatheSessionTheme } from './BreatheSessionTheme'
import { HomeStudioTheme, PraaniTheme } from './night/HomeStudioTheme'

const PLAY_FILL = PraaniTheme.primary

/** Passive listen player + hub accent — forest/cream, same as Praani home. */
export const ListenSessionTheme = {
  accent: PraaniTheme.primary,
  bg: BreatheSessionTheme.bg,
  scrimWithCover: 'rgba(26, 43, 37, 0.08)',
  scrim: 'rgba(26, 43, 37, 0.08)',
  scrimStrong: 'rgba(26, 43, 37, 0.12)',
  coverBlurIntensity: 0,
  fallbackBlurIntensity: 0,
  fallbackBg: BreatheSessionTheme.bg,

  orbColor: BreatheSessionTheme.orbColor[1],
  orbGlow: BreatheSessionTheme.orbGlow[1],
  rippleColor: BreatheSessionTheme.rippleColor[1],
  petalColor: BreatheSessionTheme.phasePetal[1],

  text: HomeStudioTheme.textPrimary,
  textMuted: HomeStudioTheme.textSecondary,
  playAccent: PLAY_FILL,
} as const
