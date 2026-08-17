/** Immersive tokens for the breathe session player — forest family, not cyan/violet. */
export const BreatheSessionTheme = {
  bg: '#0B1412',

  /** phaseAnim inputRange: 0 idle, 1 inhale, 2 hold-in, 3 exhale, 4 hold-out */
  phaseInput: [0, 1, 2, 3, 4] as const,

  phaseBg: ['#0B1412', '#0E2A24', '#12241F', '#0E2A24', '#0B1412'] as const,
  phaseGlow: ['#1E6B57', '#3D8F75', '#4ADE80', '#3D8F75', '#1E6B57'] as const,
  haloBg: [
    'rgba(30, 107, 87, 0.2)',
    'rgba(61, 143, 117, 0.26)',
    'rgba(74, 222, 128, 0.22)',
    'rgba(61, 143, 117, 0.26)',
    'rgba(30, 107, 87, 0.2)',
  ] as const,
  phasePetal: [
    'rgba(30, 107, 87, 0.55)',
    'rgba(61, 143, 117, 0.88)',
    'rgba(74, 222, 128, 0.82)',
    'rgba(61, 143, 117, 0.88)',
    'rgba(30, 107, 87, 0.7)',
  ] as const,
  orbColor: [
    'rgba(30, 107, 87, 0.58)',
    'rgba(61, 143, 117, 0.9)',
    'rgba(74, 222, 128, 0.86)',
    'rgba(61, 143, 117, 0.9)',
    'rgba(30, 107, 87, 0.8)',
  ] as const,
  orbGlow: ['#1E6B57', '#3D8F75', '#4ADE80', '#3D8F75', '#1E6B57'] as const,
  rippleColor: [
    'rgba(61, 143, 117, 0.55)',
    'rgba(74, 222, 128, 0.72)',
    'rgba(168, 197, 181, 0.68)',
    'rgba(74, 222, 128, 0.75)',
    'rgba(61, 143, 117, 0.65)',
  ] as const,
  phaseLabel: ['#A8C5B5', '#C5D5C8', '#4ADE80', '#C5D5C8', '#A8C5B5'] as const,

  bgComplete: '#07110E',
  glowComplete: '#4ADE80',

  dockBg: 'rgba(11, 20, 18, 0.82)',
  dockBorder: 'rgba(251, 246, 236, 0.08)',
  glass: 'rgba(251, 246, 236, 0.1)',

  text: '#FBF6EC',
  textMuted: 'rgba(251, 246, 236, 0.55)',
  textSoft: 'rgba(251, 246, 236, 0.35)',

  accentTeal: '#4ADE80',
  accentViolet: '#3D8F75',

  progressTrack: 'rgba(251, 246, 236, 0.08)',
  progressFill: '#4ADE80',
  progressGlow: 'rgba(74, 222, 128, 0.45)',

  chipBg: 'rgba(251, 246, 236, 0.05)',
  chipBorder: 'rgba(251, 246, 236, 0.12)',
  chipSelectedBg: 'rgba(30, 107, 87, 0.28)',
  chipSelectedText: '#FBF6EC',
  chipText: 'rgba(251, 246, 236, 0.6)',

  playGradient: ['#4ADE80', '#1E6B57'] as const,
} as const
