/** Design tokens ported from praani-moment + DESIGN.md */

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

const LIGHT = { line: 'rgba(42,32,23,.1)', chip: 'rgba(255,255,255,.66)' };

export const PALETTES: Record<TimeBand, { n: Palette; s: Partial<Palette> }> = {
  dawn: {
    n: {
      bg1: '#F8F1E4', bg2: '#F6E1BC', c1: '#FFF8E4', c2: '#F4C979', c3: '#D8994B',
      deep: '#8A5A26', deep2: '#35200D', glow: 'rgba(243,186,92,.55)',
      ink: '#2A2017', muted: '#8A765D', btn1: '#F8DA9C', btn2: '#EAAF5B', btnInk: '#2B1C0B',
      ...LIGHT,
    },
    s: {
      bg2: '#F6D9C6', c1: '#FFF1E6', c2: '#F4BD9E', c3: '#D88C72', deep: '#85503F',
      deep2: '#341C16', glow: 'rgba(240,160,128,.5)', btn1: '#F8CFB8', btn2: '#E79F84',
    },
  },
  midday: {
    n: {
      bg1: '#F3F2EA', bg2: '#E1EAD6', c1: '#F4FAEC', c2: '#AECB9C', c3: '#6D9873',
      deep: '#3E6A4B', deep2: '#12231A', glow: 'rgba(132,182,126,.5)',
      ink: '#1E2A21', muted: '#6C7B6E', btn1: '#C5DDB1', btn2: '#8EB584', btnInk: '#12231A',
      line: 'rgba(30,42,33,.1)', chip: 'rgba(255,255,255,.66)',
    },
    s: {
      bg2: '#DAEAE3', c1: '#EFFAF6', c2: '#A2CFBF', c3: '#5C998B', deep: '#33665C',
      deep2: '#0E221E', glow: 'rgba(108,180,160,.5)', btn1: '#BDE1D4', btn2: '#80B8A7',
    },
  },
  afternoon: {
    n: {
      bg1: '#F4F1E5', bg2: '#E7E9CF', c1: '#F9F8E6', c2: '#BCCB92', c3: '#7E9960',
      deep: '#4B6437', deep2: '#182210', glow: 'rgba(170,190,116,.5)',
      ink: '#22281A', muted: '#737B63', btn1: '#D2DEAC', btn2: '#A0B575', btnInk: '#182210',
      line: 'rgba(34,40,26,.1)', chip: 'rgba(255,255,255,.66)',
    },
    s: {
      bg2: '#DEE9D7', c1: '#F3F8EC', c2: '#A8C9A6', c3: '#68956E', deep: '#3D6446',
      deep2: '#112015', glow: 'rgba(128,180,130,.5)', btn1: '#C3DEC0', btn2: '#8AB58B',
    },
  },
  evening: {
    n: {
      bg1: '#F7ECE1', bg2: '#F4D5BA', c1: '#FFEBD0', c2: '#F2A762', c3: '#CA673A',
      deep: '#8A3E22', deep2: '#30130A', glow: 'rgba(238,144,80,.52)',
      ink: '#2E1C14', muted: '#8C715F', btn1: '#F7C089', btn2: '#E38B50', btnInk: '#2A1307',
      line: 'rgba(46,28,20,.1)', chip: 'rgba(255,255,255,.62)',
    },
    s: {
      bg2: '#F2D0C8', c1: '#FFE9E2', c2: '#EE9F8F', c3: '#C1616D', deep: '#7E3444',
      deep2: '#2C1017', glow: 'rgba(232,128,128,.5)', btn1: '#F5BBAC', btn2: '#DC8580',
    },
  },
  night: {
    n: {
      bg1: '#0D0F22', bg2: '#1C2048', c1: '#CFD3FF', c2: '#6A72D8', c3: '#282C74',
      deep: '#1D2156', deep2: '#060716', glow: 'rgba(114,122,236,.5)',
      ink: '#ECEAF7', muted: '#9193BC', btn1: '#A3A9F8', btn2: '#6D74DE', btnInk: '#0B0D25',
      line: 'rgba(236,234,247,.11)', chip: 'rgba(30,33,70,.55)',
    },
    s: {
      bg2: '#241C4A', c1: '#E3D8FF', c2: '#8B6FDA', c3: '#382877', deep: '#2B1E5C',
      deep2: '#0A0618', glow: 'rgba(150,114,236,.5)', btn1: '#B8A4F6', btn2: '#8468DA',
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
