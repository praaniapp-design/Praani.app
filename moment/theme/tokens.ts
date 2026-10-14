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
const STUDIO_LINE = { line: 'rgba(220,235,225,.10)', chip: 'rgba(238,243,238,0.06)' };

import { RESET_PALETTE } from './resetPalette';
/** Evergreen Night across every band (constants/theme.ts). Slight per-band tint only. */
const band = (bg2: string): { n: Palette; s: Partial<Palette> } => ({ n: { ...RESET_PALETTE, bg2 }, s: {} });
export const PALETTES: Record<TimeBand, { n: Palette; s: Partial<Palette> }> = {
  dawn: band('#1D3A2E'),
  midday: band('#1B3A2D'),
  afternoon: band('#1C382C'),
  evening: band('#1A3329'),
  night: band('#163026'),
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
