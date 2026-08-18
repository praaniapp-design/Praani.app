import { HabitTheme } from './HabitTheme'
import { HomeStudioTheme } from './HomeStudioTheme'
import type { ImageSourcePropType } from 'react-native'

/** Fallback only — playlist heroes use `guidedPlaylistCover()`. */
export const GUIDED_STUDIO_HERO_IMAGE: ImageSourcePropType = require('../assets/images/guided/praani-studio-bumper.webp')

/** Guided video studio — player, library, and session complete tokens. */
export const GuidedSessionTheme = {
  accent: HomeStudioTheme.accent,
  leaf: '#4ADE80',
  accentSoft: 'rgba(30, 107, 87, 0.16)',
  accentBorder: 'rgba(251, 246, 236, 0.28)',
  bg: HabitTheme.bg,
  surface: 'rgba(255,255,255,0.06)',
  surfaceBorder: 'rgba(255,255,255,0.1)',
  scrim: 'rgba(8, 10, 18, 0.55)',
  scrimStrong: 'rgba(8, 10, 18, 0.88)',
  text: HabitTheme.text,
  textMuted: HabitTheme.textMuted,
  textSecondary: HabitTheme.textSecondary,
  playerMaxWidth: 480,
  cardRadius: 18,
  heroRadius: 20,
  heroHeight: 196,
  stageRadius: 16,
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
