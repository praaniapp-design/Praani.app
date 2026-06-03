import AppTheme from './AppTheme'

/** Immersive guided yoga session — light text on dark studio canvas. */
const YogaSessionTheme = {
  ...AppTheme.dark,
  surfaceInstruction: '#1A2235',
  surfaceInstructionBorder: 'rgba(255, 255, 255, 0.1)',
  labelAccent: '#2DD4BF',
  ringTrack: 'rgba(255, 255, 255, 0.12)',
  coachingText: 'rgba(248, 250, 252, 0.85)',
  poseName: '#F8FAFC',
  poseCategory: 'rgba(248, 250, 252, 0.65)',
} as const

export default YogaSessionTheme
