/**
 * Home Moment pick — SPEC-P1-MOMENT-IA (Wellness final 12).
 * Pure. Does not open membership. Soft Listening is never the quiet-hours pick.
 */
import type { NeedId, FeaturedContent } from '../content/home';
import type { TimeBand } from '../theme/tokens';
import { ZERO_HISTORY_MOMENT_LINE } from '../content/copy';

export type MomentRail = 'reset' | 'body' | 'mind' | 'kit';
export type MomentAudio =
  | 'silent'
  | 'soft-optional'
  | 'soft-preferred'
  | 'audio-required'
  | 'audio-preferred';

export type FinalMoment = {
  id: string;
  title: string;
  rail: MomentRail;
  durationSec: number;
  durationLabel: string;
  audio: MomentAudio;
  kitTied: boolean;
  tag: string;
  personal: string;
  sub: string;
  momentLine: string;
};

/** Locked name ↔ id. Display titles match sessions.ts. */
export const FINAL_12: readonly FinalMoment[] = [
  {
    id: 'dy-eyes-gaze',
    title: 'Eye Ease',
    rail: 'reset',
    durationSec: 90,
    durationLabel: '90s',
    audio: 'silent',
    kitTied: false,
    tag: 'Reset now',
    personal: 'Off the glass',
    sub: 'Look away. Slow blinks. A farther gaze — then back.',
    momentLine: 'Eye Ease — ninety silent seconds for the eyes.',
  },
  {
    id: 'br-between-calls',
    title: 'Between Calls',
    rail: 'reset',
    durationSec: 90,
    durationLabel: '90s',
    audio: 'silent',
    kitTied: false,
    tag: 'Reset now',
    personal: 'Calendar gap',
    sub: 'Leave the last call at the door. Arrive empty-handed.',
    momentLine: 'Between Calls — ninety silent seconds between faces.',
  },
  {
    id: 'ch-after-hard-call',
    title: 'After the Call',
    rail: 'reset',
    durationSec: 120,
    durationLabel: '2 min',
    audio: 'soft-optional',
    kitTied: false,
    tag: 'Reset now',
    personal: 'The call is over',
    sub: 'You don’t have to solve it in this minute.',
    momentLine: 'After the Call — two minutes. No replay required.',
  },
  {
    id: 'ch-soft-focus-return',
    title: 'Back to Focus',
    rail: 'reset',
    durationSec: 90,
    durationLabel: '90s',
    audio: 'silent',
    kitTied: false,
    tag: 'Reset now',
    personal: 'One thread',
    sub: 'Choose the next small thing. Leave the rest dimmed.',
    momentLine: 'Back to Focus — ninety silent seconds on one thread.',
  },
  {
    id: 'dy-wrist-hand',
    title: 'Wrists & Neck',
    rail: 'body',
    durationSec: 120,
    durationLabel: '2 min',
    audio: 'silent',
    kitTied: false,
    tag: 'Body',
    personal: 'At the chair',
    sub: 'Tiny wrist circles, then a soft ear-to-shoulder each side.',
    momentLine: 'Wrists & Neck — two silent minutes, tiny ranges.',
  },
  {
    id: 'demo-afternoon-walk',
    title: 'Take a Walk',
    rail: 'body',
    durationSec: 180,
    durationLabel: '3 min',
    audio: 'silent',
    kitTied: false,
    tag: 'Body',
    personal: 'Leave the desk',
    sub: 'Easy corridor pace. The timer says when you’re done.',
    momentLine: 'Take a Walk — three silent minutes. Timer, not a map.',
  },
  {
    id: 'dy-soft-stretch-stand',
    title: 'Rise & Open',
    rail: 'body',
    durationSec: 120,
    durationLabel: '2 min',
    audio: 'silent',
    kitTied: false,
    tag: 'Body',
    personal: 'Beside the chair',
    sub: 'Stand clear. Soft overhead. No deep backbend.',
    momentLine: 'Rise & Open — two silent minutes on your feet.',
  },
  {
    id: 'demo-clear-head',
    title: 'Clear Head',
    rail: 'mind',
    durationSec: 120,
    durationLabel: '2 min',
    audio: 'soft-optional',
    kitTied: false,
    tag: 'Mind',
    personal: 'Set one aside',
    sub: 'Name one loop, place it to the side. The rest can wait.',
    momentLine: 'Clear Head — two minutes to set one thing aside.',
  },
  {
    id: 'ch-goodnight-desk',
    title: 'Kind Exit',
    rail: 'mind',
    durationSec: 120,
    durationLabel: '2 min',
    audio: 'soft-preferred',
    kitTied: false,
    tag: 'Mind',
    personal: 'Close the day',
    sub: 'Three soft cues. You’re done working for now.',
    momentLine: 'Kind Exit — two minutes, then leave the desk.',
  },
  {
    id: 'listen-kit-soft',
    title: 'Soft Listening',
    rail: 'kit',
    durationSec: 180,
    durationLabel: '3 min',
    audio: 'audio-required',
    kitTied: true,
    tag: 'Kit',
    personal: 'Quiet listen',
    sub: 'Sound on. If the room is loud, Settle In instead.',
    momentLine: 'Soft Listening — three minutes with sound.',
  },
  {
    id: 'demo-night-breathe',
    title: 'Wind Down',
    rail: 'kit',
    durationSec: 180,
    durationLabel: '3 min',
    audio: 'audio-preferred',
    kitTied: false,
    tag: 'Kit',
    personal: 'Before rest',
    sub: 'Longer out-breath. Captions work if you skip the sound.',
    momentLine: 'Wind Down — three quieter minutes before rest.',
  },
  {
    id: 'demo-dawn-breathe',
    title: 'Settle In',
    rail: 'reset',
    durationSec: 90,
    durationLabel: '90s',
    audio: 'silent',
    kitTied: false,
    tag: 'Reset now',
    personal: 'First quiet minute',
    sub: 'Sit or stand. One longer exhale. You’re here.',
    momentLine: ZERO_HISTORY_MOMENT_LINE,
  },
] as const;

export const SETTLE_IN_ID = 'demo-dawn-breathe';
export const SOFT_LISTENING_ID = 'listen-kit-soft';

const BY_ID: Record<string, FinalMoment> = Object.fromEntries(FINAL_12.map((m) => [m.id, m]));

const NEED_ID: Record<NeedId, string> = {
  eyes: 'dy-eyes-gaze',
  walks: 'demo-afternoon-walk',
  clear: 'demo-clear-head',
  focus: 'ch-soft-focus-return',
  between: 'br-between-calls',
  unwind: 'ch-goodnight-desk',
  sleep: 'demo-night-breathe',
};

/** Band seeds — dawn/evening/night get extra boosts in score(). */
const BAND_SEED: Record<TimeBand, Record<string, number>> = {
  dawn: { 'demo-dawn-breathe': 80, 'dy-soft-stretch-stand': 36, 'dy-eyes-gaze': 12 },
  midday: {
    'dy-eyes-gaze': 80,
    'br-between-calls': 28,
    'ch-soft-focus-return': 24,
    'dy-wrist-hand': 16,
  },
  afternoon: {
    'demo-afternoon-walk': 72,
    'dy-wrist-hand': 28,
    'dy-eyes-gaze': 22,
    'br-between-calls': 14,
    'dy-soft-stretch-stand': 12,
  },
  evening: {
    'ch-goodnight-desk': 80,
    'demo-night-breathe': 42,
    'ch-after-hard-call': 18,
    'demo-clear-head': 14,
  },
  night: {
    'demo-night-breathe': 78,
    'ch-goodnight-desk': 34,
    'demo-dawn-breathe': 18,
  },
};

export type PickMomentInput = {
  completedCount: number;
  band: TimeBand;
  /** Quiet hours — Soft Listening (audio-required) is ineligible. */
  quiet: boolean;
  /** Set only when the user tapped a need chip. */
  need?: NeedId | null;
  deskOnly?: boolean;
};

export type MomentPick = FinalMoment & { featured: FeaturedContent };

function settle(): FinalMoment {
  return BY_ID[SETTLE_IN_ID];
}

function toPick(m: FinalMoment, zeroHistory: boolean): MomentPick {
  const momentLine = zeroHistory ? ZERO_HISTORY_MOMENT_LINE : m.momentLine;
  // “Nowhere else yet” only on true zero-history; with history use band/pick personal.
  const personal = zeroHistory ? 'Nowhere else yet' : m.personal;
  return {
    ...m,
    personal,
    momentLine,
    featured: {
      tag: m.tag,
      mins: m.durationLabel,
      title: m.title,
      personal,
      sub: m.sub,
      sessionId: m.id,
    },
  };
}

function eligible(m: FinalMoment, quiet: boolean): boolean {
  if (quiet && m.audio === 'audio-required') return false;
  if (quiet && m.id === SOFT_LISTENING_ID) return false;
  return true;
}

function score(m: FinalMoment, input: PickMomentInput): number {
  if (!eligible(m, input.quiet)) return Number.NEGATIVE_INFINITY;
  let s = BAND_SEED[input.band][m.id] ?? 0;

  if (input.band === 'dawn') {
    if (m.id === SETTLE_IN_ID) s += 30;
    if (m.id === 'dy-soft-stretch-stand') s += 20;
  }
  if (input.band === 'evening' || input.band === 'night') {
    if (m.id === 'ch-goodnight-desk') s += 20;
    if (m.id === 'demo-night-breathe' && !input.quiet) s += 15;
  }
  if (input.quiet) {
    if (m.audio === 'silent') s += 40;
    else if (m.audio === 'soft-optional') s += 8;
    else if (m.audio === 'soft-preferred') s += 12;
    else if (m.audio === 'audio-preferred') s -= 25;
    if (m.id === SETTLE_IN_ID) s += 20;
  }
  if (input.deskOnly && m.id === 'demo-afternoon-walk') s -= 100;
  // Kit rail listen is never the automatic Home hero.
  if (m.id === SOFT_LISTENING_ID) s -= 500;
  return s;
}

/**
 * pickMoment
 * 1. completedCount == 0 and no need chip → Settle In
 * 2. need chip maps to a final id; audio-required + quiet → Settle In
 * 3. else highest score (dawn / evening / quiet boosts). Tie → shorter, then id.
 * Soft Listening is never returned while quiet.
 */
export function pickMoment(input: PickMomentInput): MomentPick {
  const chip = Boolean(input.need);
  if (input.completedCount === 0 && !chip) {
    return toPick(settle(), true);
  }

  if (chip && input.need) {
    const mapped = BY_ID[NEED_ID[input.need]] ?? settle();
    if (!eligible(mapped, input.quiet)) return toPick(settle(), input.completedCount === 0);
    if (input.deskOnly && mapped.id === 'demo-afternoon-walk') {
      return toPick(BY_ID['dy-wrist-hand'], false);
    }
    return toPick(mapped, input.completedCount === 0);
  }

  const ranked = [...FINAL_12].sort((a, b) => {
    const ds = score(b, input) - score(a, input);
    if (ds !== 0) return ds;
    if (a.durationSec !== b.durationSec) return a.durationSec - b.durationSec;
    return a.id.localeCompare(b.id);
  });
  const top = ranked[0];
  if (!top || !eligible(top, input.quiet) || score(top, input) === Number.NEGATIVE_INFINITY) {
    return toPick(settle(), input.completedCount === 0);
  }
  return toPick(top, false);
}
