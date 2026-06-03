/** Vivid immersive tokens for the breathe session player */
export const BreatheSessionTheme = {
  bg: '#0A0E1A',

  /** phaseAnim inputRange: 0 idle, 1 inhale, 2 hold-in, 3 exhale, 4 hold-out */
  phaseInput: [0, 1, 2, 3, 4] as const,

  /** Blue → blue-violet → purple (no teal/green) */
  phaseBg: ['#050C1A', '#06091C', '#08081F', '#0C0520', '#0A0420'] as const,
  phaseGlow: ['#4A6BB8', '#5B82E8', '#7B72DC', '#8B6CF0', '#7058C8'] as const,
  haloBg: [
    'rgba(74, 107, 184, 0.2)',
    'rgba(91, 130, 232, 0.26)',
    'rgba(123, 114, 220, 0.24)',
    'rgba(139, 108, 240, 0.28)',
    'rgba(112, 88, 200, 0.22)',
  ] as const,
  phasePetal: [
    'rgba(70, 110, 200, 0.55)',
    'rgba(90, 130, 235, 0.88)',
    'rgba(115, 105, 225, 0.82)',
    'rgba(130, 100, 240, 0.92)',
    'rgba(110, 90, 210, 0.78)',
  ] as const,
  orbColor: [
    'rgba(55, 90, 180, 0.58)',
    'rgba(75, 115, 220, 0.9)',
    'rgba(95, 85, 210, 0.86)',
    'rgba(120, 95, 235, 0.92)',
    'rgba(100, 80, 200, 0.8)',
  ] as const,
  orbGlow: ['#4A6BB8', '#5B82E8', '#7B72DC', '#8B6CF0', '#7058C8'] as const,
  rippleColor: [
    'rgba(100, 140, 220, 0.55)',
    'rgba(120, 155, 245, 0.72)',
    'rgba(150, 130, 240, 0.68)',
    'rgba(170, 140, 255, 0.75)',
    'rgba(140, 115, 230, 0.65)',
  ] as const,
  phaseLabel: ['#7A9AD4', '#88AAFF', '#A99BF0', '#B8A0FF', '#9B88E8'] as const,

  bgComplete: '#02080F',
  glowComplete: '#6B8FEE',

  dockBg: 'rgba(4, 10, 22, 0.82)',
  dockBorder: 'rgba(255, 255, 255, 0.08)',
  glass: 'rgba(255, 255, 255, 0.1)',

  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.55)',
  textSoft: 'rgba(255, 255, 255, 0.35)',

  accentTeal: '#6B8FEE',
  accentViolet: '#8B6CF0',

  progressTrack: 'rgba(255, 255, 255, 0.08)',
  progressFill: '#6B8FEE',
  progressGlow: 'rgba(107, 143, 238, 0.55)',

  chipBg: 'rgba(255, 255, 255, 0.05)',
  chipBorder: 'rgba(255, 255, 255, 0.12)',
  chipSelectedBg: 'rgba(255, 255, 255, 0.14)',
  chipSelectedText: '#FFFFFF',
  chipText: 'rgba(255, 255, 255, 0.6)',

  playGradient: ['#5B82E8', '#8B6CF0'] as const,
} as const
