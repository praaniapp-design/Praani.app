/** Coach-line pools — CONTENT-FULL G2 + CONTENT-EXPANSION §C. One line at a time. No names in shared pool. */

export type CoachTheme =
  | 'arrival'
  | 'shoulders'
  | 'between_meetings'
  | 'afternoon_dip'
  | 'kind_exit'
  | 'sleep_edge'
  | 'after_hard_call'
  | 'soft_note'
  | 'return'
  | 'no_shame'
  | 'inbox_calm'
  | 'walk'
  | 'deep_work';

export const COACH_BANK: Record<CoachTheme, string[]> = {
  arrival: [
    "You're here. That's enough for now.",
    'Nowhere else to be for a moment.',
    'The day can wait sixty seconds.',
    'Soft start. No performance required.',
    "Feet on the floor. You're arrived.",
    'Good — you showed up for yourself.',
    'Begin when the breath feels easy.',
    'This minute is yours.',
    'Landed. Soft start.',
    'The desk can wait one breath.',
  ],
  shoulders: [
    'Notice if the shoulders crept up — let them drop.',
    'Unclench the jaw. The shoulders follow.',
    'Heavy shoulders, light face.',
    'Roll them once, then forget them.',
    'Typing done for a breath — melt down.',
    'Soft collarbones. Soft hands.',
    "You don't have to hold the day up there.",
    'Drop. Breathe. Drop again.',
    'Let the traps melt on the out-breath.',
    'Heavy arms, light face.',
  ],
  between_meetings: [
    'One breath between contexts.',
    'Close the last tab in the body, not just the browser.',
    'Leave the last conversation at the door.',
    'Reset the face before the next face.',
    'Thirty seconds is still a moment.',
    'Arrive to this meeting empty-handed.',
    'Clear the throat softly. Soften the eyes.',
    "You're allowed a gap.",
    'Hang up in the body too.',
    'Ninety seconds is a real gap.',
  ],
  afternoon_dip: [
    'Fog is normal. Movement helps.',
    'Post-lunch quiet — walk it or breathe it.',
    'A short loop beats pushing through numb.',
    'Stand once. Then decide.',
    'Energy comes back in small doses.',
    'Look farther than the screen.',
    'Water, air, feet — pick one.',
    'Afternoon is allowed to be slow.',
    'Corridor air counts.',
    'Stand once before you push.',
  ],
  kind_exit: [
    'The workday can stay where it is.',
    "You're done working for now.",
    'Leave it on the out-breath.',
    'Close the laptop in the mind too.',
    'Evening gets the softer voice.',
    'No more proving tonight.',
    'Step out of the role. Keep the breath.',
    'Work stays. You go.',
    'Laptop closed — mind follows when ready.',
    'Leave the role on the chair.',
  ],
  sleep_edge: [
    'Nothing to fix tonight.',
    'If sleep comes, let it.',
    'Dark is enough.',
    'Soft in… longer out… no holds.',
    'The list can wait until light.',
    'Heavy body. Easy breath.',
    "You're safe to rest.",
    'No scoreboard in the dark.',
    'Dim the day behind you.',
    'Only breath now.',
  ],
  after_hard_call: [
    "You don't have to solve it in this minute.",
    'Let the body settle first. Words can wait.',
    'Private breath. No replay required.',
    'Soft hands. Soft jaw. The thread can wait.',
    'Kind and clear — or silence. Either is fine.',
    'Come back to the chair and the breath.',
    'Feel both feet under the desk.',
    "You're allowed a pause before you reply.",
    'Mute the replay.',
    'Chair, feet, exhale.',
  ],
  soft_note: [
    "Only if it's true.",
    'One quiet okay — or just breathe.',
    'Skip anytime. No performance.',
    'Small is perfect.',
    "Name it once. Don't dress it up.",
    'If it feels off, longer exhales instead.',
    'Optional warmth — never homework.',
    'Enough. Carry it lightly.',
    'One quiet okay is plenty.',
    'Or skip — breath is enough.',
  ],
  return: [
    'Come back whenever it builds up again.',
    'Your Moment will be here.',
    'Same desk. Fresher breath. Anytime.',
    'No streak to protect — just a door.',
    "Tomorrow's first minute is already welcome.",
    "Whenever you're ready.",
    'We can do sixty seconds or five — your call.',
    "Door's open whenever.",
    'Same Moment. New minute.',
  ],
  no_shame: [
    "Skipped a day? We're still here.",
    'Missed a moment — nothing broken.',
    'Showing up late still counts.',
    'Zero this week is fine. Begin small.',
    'No streak shame. Ever.',
    'Rest days are part of the practice.',
    "You didn't fall behind. You paused.",
    'Welcome back — no explanation needed.',
    'Quiet weeks still belong here.',
    "You didn't disappear — you rested.",
  ],
  inbox_calm: [
    "The inbox isn't the whole day.",
    'Edge, then open.',
    'You can close it again.',
    'One thread. Not all of them.',
    'Drafts can wait in drafts.',
    "Send soft — or don't.",
    'Mail has a boundary if you give it one.',
    'Step away cleaner than you arrived.',
  ],
  walk: [
    'Timer holds the shape — you hold the pace.',
    'No map required. Easy is enough.',
    'Corridor counts.',
    'Turn back when it feels halfway.',
    'Breath with steps — or just steps.',
    'Arrive with one breath at the chair.',
    'Phone can stay behind.',
    'Rain? Indoors still works.',
  ],
  deep_work: [
    'Close the door in the mind.',
    'One thread on the desk.',
    'Interruptions happen — return soft.',
    'Begin small after the pause.',
    "Focus isn't force.",
    'Leave a breadcrumb — then breathe.',
    "You're allowed a clean start mid-day.",
    'Quiet first. Keys second.',
  ],
};

const THEME_BY_KIND: Record<string, CoachTheme[]> = {
  breathe: ['arrival', 'shoulders', 'deep_work'],
  desk_move: ['shoulders', 'arrival'],
  eyes: ['afternoon_dip', 'arrival'],
  focus: ['deep_work', 'arrival'],
  transition: ['between_meetings', 'kind_exit'],
  walk: ['walk', 'afternoon_dip'],
  clear_head: ['return', 'soft_note', 'deep_work', 'inbox_calm'],
};

const THEME_BY_BAND: Record<string, CoachTheme[]> = {
  dawn: ['arrival', 'deep_work'],
  midday: ['shoulders', 'between_meetings', 'deep_work'],
  afternoon: ['afternoon_dip', 'walk'],
  evening: ['kind_exit', 'soft_note'],
  night: ['sleep_edge', 'soft_note'],
};


/** Timed-script coach lines for the Wellness final 12. Ready-screen only — steps live on the session. */
export const COACH_BY_ID: Record<string, string[]> = {
  'dy-eyes-gaze': [
    'Look away from the screen. Soften the eyes.',
    'Slow blink. No staring.',
    'Gaze farther — a wall or a window.',
    'Open softly. Eyes eased.',
  ],
  'br-between-calls': [
    'Between contexts. Soften the jaw.',
    'Leave the last call at the door.',
    'Arrive empty-handed to the next.',
    "You're between. Ready when you are.",
  ],
  'ch-after-hard-call': [
    "You don't have to solve it in this minute.",
    'Let the body settle first.',
    'No replay required.',
    'Kind and clear — or silence. Either is fine.',
  ],
  'ch-soft-focus-return': [
    'Choose the next small thing. Leave the rest dimmed.',
    'One thread stays in view.',
    'Soft shoulders. Soft eyes.',
    "Begin when you're ready — just that.",
  ],
  'dy-wrist-hand': [
    'Hands off the keyboard. Tiny ranges only.',
    'Soft wrist circles — then the other way.',
    'Ear toward the shoulder — tiny. No force.',
    'Wrists and neck soft. Done.',
  ],
  'demo-afternoon-walk': [
    'Three minutes on the clock. Easy pace.',
    'Notice the feet. Soft jaw.',
    'Turn back around halfway — the timer still runs.',
    'Arrive at the chair. One easy breath.',
  ],
  'dy-soft-stretch-stand': [
    'Stand clear. Soft knees. No deep backbend.',
    'Arms overhead — soft ribs, longer out-breath.',
    'One foot back. Tiny hip flexor. Then the other side.',
    "Step together. You're open.",
  ],
  'demo-clear-head': [
    "Set one thing aside — not forever, just for now.",
    'Name one loop quietly, then place it to the side.',
    'The rest can wait.',
    "Clear enough. Begin when you're ready.",
  ],
  'ch-goodnight-desk': [
    'The workday can stay where it is.',
    'Leave it on the exhale.',
    "Kind exit — you're done working for now.",
  ],
  'listen-kit-soft': [
    'Find a quiet pocket. Soften the eyes.',
    'In for four… and longer out.',
    'Let the count go.',
    "You're here.",
  ],
  'demo-night-breathe': [
    'Evening. Soften the eyes.',
    'Longer on the way out. No holds.',
    'Nothing to fix tonight.',
    'Dark is enough.',
  ],
  'demo-dawn-breathe': [
    'Settle in. Soften the jaw.',
    'In soft… out a little longer.',
    'Feel both feet — or the chair.',
    "You're here. Begin when you're ready.",
  ],
};

/** Pick one coach line for session ready / complete. Deterministic-ish by time bucket. */
export function pickCoachLine(opts: {
  kind?: string;
  band?: string;
  theme?: CoachTheme;
  salt?: number;
  sessionId?: string;
}): string {
  const locked = opts.sessionId ? COACH_BY_ID[opts.sessionId] : undefined;
  if (locked?.length) {
    const idx = Math.abs(opts.salt ?? 0) % locked.length;
    return locked[idx];
  }
  const themes: CoachTheme[] = opts.theme
    ? [opts.theme]
    : [
        ...(THEME_BY_BAND[opts.band ?? ''] ?? []),
        ...(THEME_BY_KIND[opts.kind ?? ''] ?? ['arrival']),
      ];
  const theme = themes[Math.abs(opts.salt ?? Date.now()) % themes.length] ?? 'arrival';
  const lines = COACH_BANK[theme];
  const idx = Math.abs((opts.salt ?? Date.now()) + theme.length * 7) % lines.length;
  return lines[idx];
}

export function coachLineCount(): number {
  return Object.values(COACH_BANK).reduce((n, arr) => n + arr.length, 0);
}
