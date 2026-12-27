import { HomeStudioTheme, PraaniTheme } from './night/HomeStudioTheme'
import type { ImageSourcePropType } from 'react-native'

/** Fallback only — playlist heroes use `guidedPlaylistCover()`. */
export const GUIDED_STUDIO_HERO_IMAGE: ImageSourcePropType = require('../assets/images/guided/praani-studio-bumper.webp')

/** Guided video studio — player, library, and session complete tokens. */
export const GuidedSessionTheme = {
  accent: PraaniTheme.primary,
  leaf: PraaniTheme.primary,
  accentSoft: HomeStudioTheme.accentWash,
  accentBorder: HomeStudioTheme.accentLine,
  bg: PraaniTheme.canvas,
  surface: PraaniTheme.card,
  surfaceBorder: PraaniTheme.border,
  scrim: 'rgba(26, 43, 37, 0.2)',
  scrimStrong: 'rgba(26, 43, 37, 0.34)',
  text: PraaniTheme.ink,
  textMuted: PraaniTheme.muted,
  textSecondary: PraaniTheme.sub,
  playerMaxWidth: 560,
  cardRadius: 18,
  heroRadius: 20,
  heroHeight: 196,
  stageRadius: 20,
  thumbAspect: 4 / 5,
  controlsHideMs: 3000,
  /** Pause/seek chrome covers snap on this fast. */
  chromeShieldSnapMs: 80,
  /**
   * Hold shields after play/seek before fade-out.
   * YouTube title / “More videos” often linger a few seconds after play starts.
   */
  chromeShieldHoldMs: 6100,
  /** First play: poster lifts + YouTube chrome — hold longer on every library video. */
  chromeShieldFirstPlayHoldMs: 9200,
  /** Slow release after hold. */
  chromeShieldFadeMs: 1400,
  heroImage: GUIDED_STUDIO_HERO_IMAGE,
} as const
