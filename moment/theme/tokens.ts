/** Design tokens — Moment pattern, green studio (forest/sage) matching live Home UX.
 * Time-band variation stays; blue night sky removed.
 */

export type TimeBand = 'dawn' | 'midday' | 'afternoon' | 'evening' | 'night';

export type Palette = {
  bg1: string;
  bg2: string;
  c1: string;
  c2: string;
  c3: string;
  deep: string;
  deep2: string;
  glow: string;
  ink: string;
  muted: string;
  btn1: string;
  btn2: string;
  btnInk: string;
  line: string;
  chip: string;
};

/** Anchors from HomeStudioTheme: canvas #FFFBF6, forest #2E5E4E, ink #1A2B25, sub #556B63 */
const STUDIO_LINE = { line: 'rgba(26,43,37,.10)', chip: 'rgba(255,255,255,.72)' };

export const PALETTES: Record<TimeBand, { n: Palette; s: Partial<Palette> }> = {
  dawn: {
    n: {
      bg1: '#FFFBF6', bg2: '#E8F0E6', c1: '#F4FAEC', c2: '#B5CFA8', c3: '#5A8A6A',
      deep: '#2E5E4E', deep2: '#1A2B25', glow: 'rgba(46,94,78,.42)',
      ink: '#1A2B25', muted: '#556B63', btn1: '#3E7A64', btn2: '#2E5E4E', btnInk: '#FFFBF6',
      ...STUDIO_LINE,
    },
    s: {
      bg2: '#E4EDE6', c1: '#F0F7F0', c2: '#A8C9B0', c3: '#4E7A62', deep: '#265448',
      deep2: '#15241F', glow: 'rgba(46,94,78,.32)', btn1: '#5A8A72', btn2: '#3E6E5A',
    },
  },
  midday: {
    n: {
      bg1: '#FFFBF6', bg2: '#E1EAD6', c1: '#F4FAEC', c2: '#AECB9C', c3: '#2E5E4E',
      deep: '#1F4C3F', deep2: '#12231A', glow: 'rgba(46,94,78,.48)',
      ink: '#1A2B25', muted: '#556B63', btn1: '#3E7A64', btn2: '#2E5E4E', btnInk: '#FFFBF6',
      ...STUDIO_LINE,
    },
    s: {
      bg2: '#DAEAE3', c1: '#EFFAF6', c2: '#A2CFBF', c3: '#33665C', deep: '#1A4338',
      deep2: '#0E221E', glow: 'rgba(46,94,78,.36)', btn1: '#4E8A78', btn2: '#33665C',
    },
  },
  afternoon: {
    n: {
      bg1: '#FFFBF6', bg2: '#E4E9D4', c1: '#F6F8E8', c2: '#B4C898', c3: '#3E6A4B',
      deep: '#2E5E4E', deep2: '#182210', glow: 'rgba(62,106,75,.45)',
      ink: '#1A2B25', muted: '#556B63', btn1: '#4A7A58', btn2: '#2E5E4E', btnInk: '#FFFBF6',
      ...STUDIO_LINE,
    },
    s: {
      bg2: '#DEE9D7', c1: '#F3F8EC', c2: '#A8C9A6', c3: '#3D6446', deep: '#265448',
      deep2: '#112015', glow: 'rgba(46,94,78,.36)', btn1: '#5A8A6A', btn2: '#3D6446',
    },
  },
  evening: {
    n: {
      bg1: '#FBF8F2', bg2: '#E4E8D8', c1: '#F2F6E8', c2: '#A8B892', c3: '#3E6A4B',
      deep: '#2E5E4E', deep2: '#1A2B25', glow: 'rgba(46,94,78,.44)',
      ink: '#1A2B25', muted: '#556B63', btn1: '#3E7A64', btn2: '#2E5E4E', btnInk: '#FFFBF6',
      line: 'rgba(26,43,37,.10)', chip: 'rgba(255,255,255,.68)',
    },
    s: {
      bg2: '#E0E6DA', c1: '#EEF4EA', c2: '#9CB890', c3: '#3D6446', deep: '#265448',
      deep2: '#15241F', glow: 'rgba(46,94,78,.34)', btn1: '#4E8A72', btn2: '#3D6446',
    },
  },
  night: {
    n: {
      // Soft sage studio night — forest/sage, not blue sky
      bg1: '#F3F6F3', bg2: '#D5E3DA', c1: '#E8F2EB', c2: '#7BA08A', c3: '#2E5E4E',
      deep: '#1F4C3F', deep2: '#12231A', glow: 'rgba(46,94,78,.50)',
      ink: '#1A2B25', muted: '#556B63', btn1: '#3E7A64', btn2: '#2E5E4E', btnInk: '#FFFBF6',
      line: 'rgba(26,43,37,.11)', chip: 'rgba(255,255,255,.70)',
    },
    s: {
      bg2: '#CDE0D4', c1: '#E2EFE6', c2: '#6E9580', c3: '#265448', deep: '#1A4338',
      deep2: '#0E1F18', glow: 'rgba(46,94,78,.38)', btn1: '#4E8A72', btn2: '#265448',
    },
  },
};

export const TIME_BANDS: TimeBand[] = ['dawn', 'midday', 'afternoon', 'evening', 'night'];

export const BAND_LABEL: Record<TimeBand, string> = {
  dawn: 'Dawn',
  midday: 'Midday',
  afternoon: 'Afternoon',
  evening: 'Evening',
  night: 'Night',
};

export const BAND_CLOCK: Record<TimeBand, string> = {
  dawn: '7:00 AM',
  midday: '11:00 AM',
  afternoon: '3:00 PM',
  evening: '7:00 PM',
  night: '10:00 PM',
};

/** Dot index for each band (4 dots: morning, midday/afternoon, evening, night) */
export const BAND_DOT: Record<TimeBand, number> = {
  dawn: 0,
  midday: 1,
  afternoon: 1,
  evening: 2,
  night: 3,
};

export const EASING = {
  out: 'cubic-bezier(.16,1,.3,1)',
  io: 'cubic-bezier(.65,0,.35,1)',
  soft: 'cubic-bezier(.37,0,.63,1)',
};

export const SHIFT_MS = 1600;
export const CONTENT_MAX = 430;

export function resolvePalette(band: TimeBand, soft: boolean): Palette {
  const p = PALETTES[band];
  return soft ? { ...p.n, ...p.s } : { ...p.n };
}

export function bandFromDate(d = new Date()): TimeBand {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 5 && h < 10) return 'dawn';
  if (h >= 10 && h < 13.5) return 'midday';
  if (h >= 13.5 && h < 16) return 'afternoon';
  if (h >= 16 && h < 20) return 'evening';
  return 'night';
}

export function isTimeBand(v: string | null | undefined): v is TimeBand {
  return !!v && TIME_BANDS.includes(v as TimeBand);
}

/** True when palette reads as a dark sky (stars / night orb). Studio green stays light. */
export function isDarkPalette(p: Palette): boolean {
  const hex = p.bg1.replace('#', '');
  if (hex.length < 6) return false;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  // relative luminance threshold — studio cream/sage are well above
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.35;
}
