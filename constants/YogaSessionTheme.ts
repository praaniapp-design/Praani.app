import AppTheme from './AppTheme'

/** Immersive guided yoga session — cream text on forest canvas. */
const YogaSessionTheme = {
  ...AppTheme.dark,
  surfaceInstruction: '#1A2622',
  surfaceInstructionBorder: 'rgba(251, 246, 236, 0.1)',
  labelAccent: '#4ADE80',
  ringTrack: 'rgba(251, 246, 236, 0.12)',
  coachingText: 'rgba(251, 246, 236, 0.85)',
  poseName: '#FBF6EC',
  poseCategory: 'rgba(251, 246, 236, 0.65)',
} as const

export default YogaSessionTheme
