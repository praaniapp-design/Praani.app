/**
 * Threshold Home — IA + copy SoT (praani-home-concept).
 * Rails/tiles map to real DEMO session ids. Soft Listening is Kit-tied with real ambient audio.
 */

import type { TimeBand } from '../theme/tokens';

export type NeedId = 'eyes' | 'walks' | 'clear' | 'focus' | 'between' | 'unwind' | 'sleep';
export type RailId = 'between' | 'eyes' | 'body' | 'quiet';
export type HeroVariant = 'orb' | 'grain' | 'wash' | null;

export type HomeTile = {
  sessionId: string;
  title: string;
  meta: string;
  /** Soft need whisper — omit when title already carries the need */
  tag?: string | null;
  hero?: HeroVariant;
  icon: 'eyes' | 'palm' | 'focus' | 'shake' | 'reset' | 'name' | 'walk' | 'wrists' | 'neck' | 'exit' | 'moon' | 'unwind';
};

export type FeaturedContent = {
  tag: string;
  mins: string;
  title: string;
  personal: string;
  sub: string;
  sessionId: string;
};

export type BandHome = {
  when: string;
  h1: string;
  h1Em: string;
  momentLine: string;
  exitLine: string;
  exitCta: string;
  /** Exit CTA session — kind exit time-aware */
  exitSessionId: string;
  rails: RailId[];
  defaultNeed: NeedId;
  featured: FeaturedContent;
};

export const NEED_CHIPS: { id: NeedId; label: string }[] = [
  { id: 'eyes', label: 'Eyes' },
  { id: 'walks', label: 'Walks' },
  { id: 'clear', label: 'Clear head' },
  { id: 'focus', label: 'Focus' },
  { id: 'between', label: 'Between calls' },
  { id: 'unwind', label: 'Unwind' },
  { id: 'sleep', label: 'Sleep' },
];

export const RAIL_META: Record<RailId, { title: string; span?: string }> = {
  between: { title: 'Between the calls' },
  eyes: { title: 'Eyes & focus' },
  body: { title: 'Body returning' },
  quiet: { title: 'Toward quieter' },
};

/** Chip → featured + rail re-rank */
export const NEED_FEATURED: Record<
  NeedId,
  FeaturedContent & { moment: string; railOrder: RailId[] }
> = {
  eyes: {
    tag: 'Reset now',
    mins: '90s',
    title: 'Eye Ease',
    personal: 'Off the glass',
    sub: 'Look away. Slow blinks. A farther gaze — then back.',
    sessionId: 'dy-eyes-gaze',
    moment: 'Eye Ease — ninety silent seconds for the eyes.',
    railOrder: ['eyes', 'between', 'body'],
  },
  walks: {
    tag: 'Body',
    mins: '3 min',
    title: 'Take a Walk',
    personal: 'Leave the desk',
    sub: 'Easy corridor pace. The timer says when you’re done.',
    sessionId: 'demo-afternoon-walk',
    moment: 'Take a Walk — three silent minutes. Timer, not a map.',
    railOrder: ['body', 'between', 'eyes'],
  },
  clear: {
    tag: 'Mind',
    mins: '2 min',
    title: 'Clear Head',
    personal: 'Set one aside',
    sub: 'Name one loop, place it to the side. The rest can wait.',
    sessionId: 'demo-clear-head',
    moment: 'Clear Head — two minutes to set one thing aside.',
    railOrder: ['between', 'eyes', 'body'],
  },
  focus: {
    tag: 'Reset now',
    mins: '90s',
    title: 'Back to Focus',
    personal: 'One thread',
    sub: 'Choose the next small thing. Leave the rest dimmed.',
    sessionId: 'ch-soft-focus-return',
    moment: 'Back to Focus — ninety silent seconds on one thread.',
    railOrder: ['eyes', 'between', 'body'],
  },
  between: {
    tag: 'Reset now',
    mins: '90s',
    title: 'Between Calls',
    personal: 'Calendar gap',
    sub: 'Leave the last call at the door. Arrive empty-handed.',
    sessionId: 'br-between-calls',
    moment: 'Between Calls — ninety silent seconds between faces.',
    railOrder: ['between', 'eyes', 'body'],
  },
  unwind: {
    tag: 'Mind',
    mins: '2 min',
    title: 'Kind Exit',
    personal: 'Close the day',
    sub: 'Three soft cues. You’re done working for now.',
    sessionId: 'ch-goodnight-desk',
    moment: 'Kind Exit — two minutes, then leave the desk.',
    railOrder: ['quiet', 'between'],
  },
  sleep: {
    tag: 'Kit',
    mins: '3 min',
    title: 'Wind Down',
    personal: 'Before rest',
    sub: 'Longer out-breath. Captions work if you skip the sound.',
    sessionId: 'demo-night-breathe',
    moment: 'Wind Down — three quieter minutes before rest.',
    railOrder: ['quiet'],
  },
};

export const BAND_HOME: Record<TimeBand, BandHome> = {
  dawn: {
    when: 'Dawn · still quiet',
    h1: "The day hasn't asked much yet.",
    h1Em: 'What would help?',
    momentLine: 'Ninety soft seconds before the first ping.',
    exitLine: 'The morning is still yours.',
    exitCta: 'Settle In',
    exitSessionId: 'demo-dawn-breathe',
    rails: ['between', 'eyes'],
    defaultNeed: 'eyes',
    featured: {
      tag: 'Reset now',
      mins: '90s',
      title: 'Settle In',
      personal: 'Nowhere else yet',
      sub: 'Sit or stand. One longer exhale. You’re here.',
      sessionId: 'demo-dawn-breathe',
    },
  },
  midday: {
    when: 'Midday · mid-stream',
    h1: "You've been in it a while.",
    h1Em: 'Step out for a beat?',
    momentLine: 'A hallway loop, or eyes off the glass.',
    exitLine: "Come back when you're ready.",
    exitCta: 'Take five, then return',
    exitSessionId: 'dy-eyes-gaze',
    rails: ['eyes', 'body'],
    defaultNeed: 'eyes',
    featured: {
      tag: 'Reset now',
      mins: '90s',
      title: 'Eye Ease',
      personal: 'Off the glass',
      sub: 'Look away. Slow blinks. A farther gaze — then back.',
      sessionId: 'dy-eyes-gaze',
    },
  },
  afternoon: {
    when: 'Afternoon · the dip',
    h1: 'Energy softens here.',
    h1Em: 'A kind reset?',
    momentLine: 'Water, a walk, or eyes away from the glass.',
    exitLine: 'The afternoon can wait a minute.',
    exitCta: 'Take five, then return',
    exitSessionId: 'demo-afternoon-walk',
    rails: ['body', 'eyes'],
    defaultNeed: 'walks',
    featured: {
      tag: 'Body',
      mins: '3 min',
      title: 'Take a Walk',
      personal: 'Leave the desk',
      sub: 'Easy corridor pace. The timer says when you’re done.',
      sessionId: 'demo-afternoon-walk',
    },
  },
  evening: {
    when: 'Evening · edges softening',
    h1: 'The sharp part is over.',
    h1Em: 'Close kindly?',
    momentLine: 'Shake the last call off. Then leave the desk.',
    exitLine: 'Put the day down gently.',
    exitCta: 'Kind Exit',
    exitSessionId: 'ch-goodnight-desk',
    rails: ['between', 'quiet'],
    defaultNeed: 'unwind',
    featured: {
      tag: 'Mind',
      mins: '2 min',
      title: 'Kind Exit',
      personal: 'Close the day',
      sub: 'Three soft cues. You’re done working for now.',
      sessionId: 'ch-goodnight-desk',
    },
  },
  night: {
    when: 'Night · almost still',
    h1: 'Nothing left to prove.',
    h1Em: 'Wind down.',
    momentLine: 'Wind Down — three quieter minutes before rest.',
    exitLine: 'Nothing left on the desk.',
    exitCta: 'Wind Down',
    exitSessionId: 'demo-night-breathe',
    rails: ['quiet'],
    defaultNeed: 'sleep',
    featured: {
      tag: 'Kit',
      mins: '3 min',
      title: 'Wind Down',
      personal: 'Before rest',
      sub: 'Longer out-breath. Captions work if you skip the sound.',
      sessionId: 'demo-night-breathe',
    },
  },
};

/** One editorial hero per rail; need-tags quiet when title carries need.
 * Heroes only from final 12 (SPEC-P1-LIBRARY-CAP) — micros never Threshold rail tiles. */
export const RAIL_TILES: Record<RailId, HomeTile[]> = {
  between: [
    {
      sessionId: 'br-between-calls',
      title: 'Between Calls',
      meta: '90s · silent',
      hero: 'orb',
      icon: 'shake',
    },
    {
      sessionId: 'ch-after-hard-call',
      title: 'After the Call',
      meta: '2 min · soft optional',
      icon: 'reset',
    },
    {
      sessionId: 'demo-clear-head',
      title: 'Clear Head',
      meta: '2 min · soft optional',
      tag: 'Clear',
      icon: 'name',
    },
  ],
  eyes: [
    {
      sessionId: 'dy-eyes-gaze',
      title: 'Eye Ease',
      meta: '90s · silent',
      hero: 'grain',
      icon: 'eyes',
    },
    {
      sessionId: 'ch-soft-focus-return',
      title: 'Back to Focus',
      meta: '90s · silent',
      tag: 'Focus',
      icon: 'focus',
    },
    {
      sessionId: 'demo-dawn-breathe',
      title: 'Settle In',
      meta: '90s · silent',
      icon: 'palm',
    },
  ],
  body: [
    {
      sessionId: 'demo-afternoon-walk',
      title: 'Take a Walk',
      meta: '3 min · silent',
      hero: 'wash',
      icon: 'walk',
    },
    {
      sessionId: 'dy-wrist-hand',
      title: 'Wrists & Neck',
      meta: '2 min · silent',
      tag: 'Wrists',
      icon: 'wrists',
    },
    {
      sessionId: 'dy-soft-stretch-stand',
      title: 'Rise & Open',
      meta: '2 min · silent',
      tag: 'Stand',
      icon: 'neck',
    },
  ],
  quiet: [
    {
      sessionId: 'ch-goodnight-desk',
      title: 'Kind Exit',
      meta: '2 min · soft preferred',
      hero: 'orb',
      icon: 'exit',
    },
    {
      sessionId: 'demo-night-breathe',
      title: 'Wind Down',
      meta: '3 min · audio preferred',
      tag: 'Sleep',
      icon: 'moon',
    },
    {
      sessionId: 'listen-kit-soft',
      title: 'Soft Listening',
      meta: '3 min · audio required',
      icon: 'unwind',
    },
  ],
};

/** Soft Listening — Kit-tied only; audio required (SPEC forbids fake catalogue). */
export const SOFT_LISTENING = [
  {
    id: 'kit',
    name: 'Soft Listening',
    sub: '3 min · captions guide · Kit earbuds optional',
    kitTied: true as const,
    sessionId: 'listen-kit-soft',
  },
] as const;

/**
 * Time-gated rails + chip re-rank.
 * Dawn/midday/afternoon: max 2 workday rails; quiet only evening·night or Sleep/Unwind chip.
 */
export function resolveRails(band: TimeBand, need: NeedId, chipDriven: boolean): RailId[] {
  const bandDef = BAND_HOME[band];
  const workday = band === 'dawn' || band === 'midday' || band === 'afternoon';
  const eveningish = band === 'evening' || band === 'night';

  if (need === 'sleep' || need === 'unwind') {
    return NEED_FEATURED[need].railOrder.slice(0, 2);
  }

  if (!chipDriven) {
    return bandDef.rails.slice(0, workday ? 2 : 2);
  }

  const order = NEED_FEATURED[need].railOrder;
  const allowed = new Set(bandDef.rails);

  if (workday) {
    if (band === 'dawn') {
      if (need === 'walks') {
        const second = bandDef.rails[0] === 'body' ? 'eyes' : bandDef.rails[0];
        return ['body', second].slice(0, 2) as RailId[];
      }
      const primary = (order.find((r) => r !== 'quiet') || 'eyes') as RailId;
      const second = (bandDef.rails.find((r) => r !== primary) || bandDef.rails[0]) as RailId;
      return [primary, second].filter((v, i, a) => a.indexOf(v) === i).slice(0, 2) as RailId[];
    }
    // midday / afternoon
    let show = order.filter((r) => allowed.has(r) || r === 'body').slice(0, 2) as RailId[];
    if (show.length < 2) {
      for (const r of bandDef.rails) {
        if (!show.includes(r) && show.length < 2) show.push(r);
      }
    }
    return show.filter((r) => r !== 'quiet').slice(0, 2);
  }

  // evening / night
  let show = order.filter((r) => r === 'quiet' || allowed.has(r)).slice(0, 2) as RailId[];
  if (eveningish && !show.includes('quiet')) show.push('quiet');
  return [...new Set(show)].slice(0, 2) as RailId[];
}

export function resolveFeatured(
  band: TimeBand,
  need: NeedId,
  chipDriven: boolean
): { featured: FeaturedContent; momentLine: string } {
  if (chipDriven) {
    const n = NEED_FEATURED[need];
    return {
      featured: {
        tag: n.tag,
        mins: n.mins,
        title: n.title,
        personal: n.personal,
        sub: n.sub,
        sessionId: n.sessionId,
      },
      momentLine: n.moment,
    };
  }
  const b = BAND_HOME[band];
  return { featured: b.featured, momentLine: b.momentLine };
}
