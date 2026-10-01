import { PraaniTheme } from './HomeStudioTheme'

/**
 * Guided yoga session — cream atmosphere + outdoor-readable chrome.
 * Skip / Up Next / close must silhouette on bright leaf bg (Walk-parity).
 */
const YogaSessionTheme = {
  background: PraaniTheme.canvas,
  canvas: PraaniTheme.canvas,
  surface: PraaniTheme.card,
  surfaceElevated: '#F7F2EB',
  text: PraaniTheme.ink,
  textSecondary: PraaniTheme.sub,
  textMuted: PraaniTheme.muted,
  accent: PraaniTheme.primary,
  accentTeal: PraaniTheme.primary,
  accentPurple: PraaniTheme.primary,
  scrim: 'rgba(26, 43, 37, 0.12)',
  scrimStrong: 'rgba(26, 43, 37, 0.22)',
  border: PraaniTheme.border,
  glow: 'rgba(46, 94, 78, 0.3)',
  surfaceInstruction: PraaniTheme.card,
  surfaceInstructionBorder: PraaniTheme.border,
  labelAccent: PraaniTheme.primary,
  ringTrack: 'rgba(46, 94, 78, 0.16)',
  ringFill: 'rgba(255, 255, 255, 0.94)',
  coachingText: PraaniTheme.ink,
  poseName: PraaniTheme.ink,
  poseCategory: PraaniTheme.sub,
  /** Solid panels for skip / pill / up-next on cream leaf atmosphere */
  chromeBg: '#FFFFFF',
  /** Sage wash — silhouettes on cream better than pure white */
  chromeControlBg: '#E8EDE9',
  chromeBorder: 'rgba(26, 43, 37, 0.36)',
  chromeBorderSoft: 'rgba(26, 43, 37, 0.22)',
  chromeInk: PraaniTheme.ink,
  chromeMuted: PraaniTheme.sub,
} as const

export default YogaSessionTheme
