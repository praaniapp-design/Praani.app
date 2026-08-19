/** Immersive tokens for the breathe session player — forest family, not cyan/violet. */
export const BreatheSessionTheme = {
  bg: '#FFFBF6',

  /** phaseAnim inputRange: 0 idle, 1 inhale, 2 hold-in, 3 exhale, 4 hold-out */
  phaseInput: [0, 1, 2, 3, 4] as const,

  phaseBg: ['#FFFBF6', '#F4F8F5', '#EEF4F0', '#F4F8F5', '#FFFBF6'] as const,
  phaseGlow: ['#2E5E4E', '#4F7C6D', '#2E5E4E', '#4F7C6D', '#2E5E4E'] as const,
  haloBg: [
    'rgba(46, 94, 78, 0.08)',
    'rgba(46, 94, 78, 0.12)',
    'rgba(46, 94, 78, 0.14)',
    'rgba(46, 94, 78, 0.12)',
    'rgba(46, 94, 78, 0.08)',
  ] as const,
  phasePetal: [
    'rgba(46, 94, 78, 0.58)',
    'rgba(46, 94, 78, 0.74)',
    'rgba(46, 94, 78, 0.84)',
    'rgba(46, 94, 78, 0.74)',
    'rgba(46, 94, 78, 0.62)',
  ] as const,
  orbColor: [
    'rgba(46, 94, 78, 0.64)',
    'rgba(46, 94, 78, 0.82)',
    'rgba(46, 94, 78, 0.9)',
    'rgba(46, 94, 78, 0.82)',
    'rgba(46, 94, 78, 0.7)',
  ] as const,
  orbGlow: ['#2E5E4E', '#4F7C6D', '#2E5E4E', '#4F7C6D', '#2E5E4E'] as const,
  rippleColor: [
    'rgba(46, 94, 78, 0.46)',
    'rgba(46, 94, 78, 0.58)',
    'rgba(46, 94, 78, 0.66)',
    'rgba(46, 94, 78, 0.58)',
    'rgba(46, 94, 78, 0.5)',
  ] as const,
  phaseLabel: ['#6B7D75', '#4F7C6D', '#2E5E4E', '#4F7C6D', '#6B7D75'] as const,

  bgComplete: '#F4F8F5',
  glowComplete: '#2E5E4E',

  dockBg: 'rgba(255, 255, 255, 0.92)',
  dockBorder: 'rgba(26, 43, 37, 0.1)',
  glass: 'rgba(46, 94, 78, 0.08)',

  text: '#1A2B25',
  textMuted: '#6B7D75',
  textSoft: '#8A9A94',

  accentTeal: '#2E5E4E',
  accentViolet: '#4F7C6D',

  progressTrack: 'rgba(26, 43, 37, 0.1)',
  progressFill: '#2E5E4E',
  progressGlow: 'rgba(46, 94, 78, 0.3)',

  chipBg: '#FFFFFF',
  chipBorder: '#EAECE7',
  chipSelectedBg: '#E8EDE9',
  chipSelectedText: '#2E5E4E',
  chipText: '#6B7D75',

  playGradient: ['#2E5E4E', '#2E5E4E'] as const,
} as const
