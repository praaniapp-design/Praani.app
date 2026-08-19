import { PraaniTheme } from './HomeStudioTheme'

/** Guided yoga session aligned to Praani premium light tokens. */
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
  ringTrack: PraaniTheme.primaryLight,
  coachingText: PraaniTheme.ink,
  poseName: PraaniTheme.ink,
  poseCategory: PraaniTheme.sub,
} as const

export default YogaSessionTheme
