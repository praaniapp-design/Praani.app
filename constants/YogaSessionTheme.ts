import { PraaniTheme } from './HomeStudioTheme'

/**
 * Guided yoga session — cream atmosphere + outdoor-readable chrome.
 * Skip / Up Next / close must silhouette on bright leaf bg (Walk-parity).
 */
const YogaSessionTheme = {
  background: PraaniTheme.canvas,
  canvas: PraaniTheme.canvas,
  surface: PraaniTheme.card,
  surfaceElevated: '#1B2E26',
  text: PraaniTheme.ink,
  textSecondary: PraaniTheme.sub,
  textMuted: PraaniTheme.muted,
  accent: PraaniTheme.primary,
  accentTeal: PraaniTheme.primary,
  accentPurple: PraaniTheme.primary,
  scrim: 'rgba(0,0,0,0.25)',
  scrimStrong: 'rgba(220,235,225,0.12)',
  border: PraaniTheme.border,
  glow: 'rgba(143,209,168,0.25)',
  surfaceInstruction: PraaniTheme.card,
  surfaceInstructionBorder: PraaniTheme.border,
  labelAccent: PraaniTheme.primary,
  ringTrack: 'rgba(143,209,168,0.16)',
  ringFill: 'rgba(255, 255, 255, 0.94)',
  coachingText: PraaniTheme.ink,
  poseName: PraaniTheme.ink,
  poseCategory: PraaniTheme.sub,
  /** Solid panels for skip / pill / up-next on cream leaf atmosphere */
  chromeBg: '#14231D',
  /** Sage wash — silhouettes on cream better than pure white */
  chromeControlBg: '#1B2E26',
  chromeBorder: 'rgba(220,235,225,0.2)',
  chromeBorderSoft: 'rgba(220,235,225,0.12)',
  chromeInk: PraaniTheme.ink,
  chromeMuted: PraaniTheme.sub,
} as const

export default YogaSessionTheme
