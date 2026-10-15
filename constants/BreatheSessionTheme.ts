/** Immersive tokens for the breathe session player — dark premium forest glow. */
export const BreatheSessionTheme = {
  bg: '#0B1411',

  /** phaseAnim inputRange: 0 idle, 1 inhale, 2 hold-in, 3 exhale, 4 hold-out */
  phaseInput: [0, 1, 2, 3, 4] as const,

  phaseBg: ['#0C1411', '#101A16', '#0E1814', '#101A16', '#0C1411'] as const,
  phaseGlow: ['#4F7C6D', '#8FD1A8', '#5E8F7E', '#8FD1A8', '#4F7C6D'] as const,
  haloBg: [
    'rgba(143, 209, 168, 0.18)',
    'rgba(143, 209, 168, 0.28)',
    'rgba(143, 209, 168, 0.32)',
    'rgba(143, 209, 168, 0.28)',
    'rgba(143, 209, 168, 0.18)',
  ] as const,
  phasePetal: [
    'rgba(143, 209, 168, 0.58)',
    'rgba(143, 209, 168, 0.74)',
    'rgba(143, 209, 168, 0.84)',
    'rgba(143, 209, 168, 0.74)',
    'rgba(143, 209, 168, 0.62)',
  ] as const,
  orbColor: [
    'rgba(106, 148, 130, 0.82)',
    'rgba(143, 209, 168, 0.92)',
    'rgba(138, 180, 160, 0.95)',
    'rgba(143, 209, 168, 0.92)',
    'rgba(106, 148, 130, 0.85)',
  ] as const,
  /** Pearl highlight / mid / deep for 3D sphere body */
  orbCoreHi: ['#C5D9CE', '#D2E4DA', '#DCEBE3', '#D2E4DA', '#C5D9CE'] as const,
  orbCoreMid: ['#6A9482', '#8FD1A8', '#8AB4A0', '#8FD1A8', '#6A9482'] as const,
  orbCoreDeep: ['#1E3D32', '#244A3D', '#2A5647', '#244A3D', '#1E3D32'] as const,
  orbGlow: ['#4F7C6D', '#8FD1A8', '#5E8F7E', '#8FD1A8', '#4F7C6D'] as const,
  rippleColor: [
    'rgba(196, 220, 208, 0.42)',
    'rgba(210, 228, 218, 0.62)',
    'rgba(220, 235, 226, 0.7)',
    'rgba(210, 228, 218, 0.62)',
    'rgba(196, 220, 208, 0.48)',
  ] as const,
  phaseLabel: ['#A8BDB4', '#C5D9CE', '#D2E4DA', '#C5D9CE', '#A8BDB4'] as const,

  bgComplete: '#101A16',
  glowComplete: '#8FD1A8',

  dockBg: 'rgba(12, 20, 17, 0.72)',
  dockBorder: 'rgba(196, 220, 208, 0.14)',
  glass: 'rgba(143, 209, 168, 0.12)',

  text: '#F2F6F4',
  textMuted: '#9DB0A6',
  textSoft: '#9DB0A6',

  accentTeal: '#8FD1A8',
  accentViolet: '#8FD1A8',

  progressTrack: 'rgba(196, 220, 208, 0.14)',
  progressFill: '#8FD1A8',
  progressGlow: 'rgba(143, 209, 168, 0.35)',

  chipBg: 'rgba(255, 255, 255, 0.08)',
  chipBorder: 'rgba(196, 220, 208, 0.18)',
  chipSelectedBg: 'rgba(143, 209, 168, 0.28)',
  chipSelectedText: '#F2F6F4',
  chipText: '#A8BDB4',

  playGradient: ['#8FD1A8', '#6FB48C'] as const,

  /** Dark vignette wash over foliage atmosphere */
  atmosphereWash: ['rgba(6, 14, 10, 0.55)', 'rgba(5, 12, 9, 0.78)', 'rgba(3, 8, 6, 0.9)'] as const,
} as const
