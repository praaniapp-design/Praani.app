/** Curated launch set — CONTENT-EXPANSION §1 (18 heroes + 8 micros). Smart picker fuel, not a catalogue. */

export type SessionKind =
  | 'breathe'
  | 'desk_move'
  | 'eyes'
  | 'walk'
  | 'clear_head'
  | 'focus'
  | 'transition';

/** @deprecated alias — map old desk_yoga → desk_move */
export type LegacySessionKind = SessionKind | 'desk_yoga';

export type DemoSession = {
  id: string;
  kind: SessionKind;
  title: string;
  label: string;
  focus: string;
  cue: string;
  durationSec: number;
  durationLabel: string;
  band?: 'dawn' | 'midday' | 'afternoon' | 'evening' | 'night' | 'any';
  /** Extra bands this session fits (ranker soft boost) */
  bands?: Array<'dawn' | 'midday' | 'afternoon' | 'evening' | 'night' | 'any'>;
  when: string;
  homeLine: string;
  done: string;
  rest: string;
  safety: string;
  steps: string[];
  easier?: string;
  /** Corridor / leave-desk — muted when deskOnly */
  needsLeaveDesk?: boolean;
  /** Hero list vs Quick micros */
  tier: 'hero' | 'micro';
  /** Soft listening / Welcome Kit–tied */
  kitTied?: boolean;
  /** Content not fully scripted — thin stub for Home rails */
  stub?: boolean;
  /** Ambient bed URI path (bundled via require map in player) */
  audioSrc?: string;
};

export const KIND_LABEL: Record<SessionKind, string> = {
  breathe: 'Breathe',
  desk_move: 'Desk move',
  eyes: 'Eyes',
  walk: 'Walk',
  clear_head: 'Clear head',
  focus: 'Focus',
  transition: 'Transition',
};

export const DEMOS: DemoSession[] = [
  // ——— Heroes (18) ———
  {
    id: 'demo-dawn-breathe',
    kind: 'breathe',
    title: 'Settle In',
    label: 'Breathe',
    focus: 'First quiet minute',
    cue: 'At your desk',
    durationSec: 90,
    durationLabel: '90s',
    band: 'dawn',
    bands: ['dawn'],
    when: 'First 60 seconds · zero history',
    homeLine: 'Settle In — ninety quiet seconds. Nowhere else yet.',
    done: "You're here. That's enough to begin.",
    rest: "I'll be here when you need me.",
    safety: 'Soften only — stop if lightheaded.',
    steps: [
      'Sit or stand at the desk. Unclench the jaw. Drop the shoulders. One longer out-breath.',
      'In soft through the nose… out a little longer through the mouth. Soft blink if you like.',
      'Feel both feet on the floor — or the chair under you. Nowhere else for ninety seconds.',
      'One more longer out-breath. Soft face. Soft hands. You are here.',
      "That's enough to begin. Ready when you are.",
    ],
    easier: 'One longer exhale, then begin.',
    tier: 'hero',
  },
  {
    id: 'br-focus-426',
    kind: 'focus',
    title: 'Focus Breath (4-2-6)',
    label: 'Focus',
    focus: 'Deep-work start',
    cue: 'Seated · feet flat',
    durationSec: 150,
    durationLabel: '2.5 min',
    band: 'midday',
    bands: ['dawn', 'midday'],
    when: 'Deep-work start',
    homeLine: 'Ready to begin a thread? Two and a half minutes of focus breath.',
    done: 'Quiet first. Keys second.',
    rest: 'Come back when the next block starts.',
    safety: 'If anything feels sharp or off, ease out and rest. Skip holds if lightheaded.',
    steps: [
      'Feet flat. Soften the jaw. Nowhere else for a moment.',
      'In for four… soft hold for two… out for six.',
      'Again — in four, soft two, longer out.',
      'One more round. Soft shoulders.',
      'Begin the thread when you’re ready.',
    ],
    easier: 'Skip the hold — longer exhales only.',
    tier: 'hero',
  },
  {
    id: 'br-between-calls',
    kind: 'transition',
    title: 'Between Calls',
    label: 'Transition',
    focus: 'Calendar gap',
    cue: 'At your desk',
    durationSec: 90,
    durationLabel: '90s',
    band: 'any',
    bands: ['midday', 'afternoon', 'any'],
    when: 'Calendar gap under 3 minutes',
    homeLine: 'Between Calls — ninety desk seconds. Leave the last call at the door.',
    done: "You're between. Ready when you are.",
    rest: 'Open to the next when ready.',
    safety: 'Soften only — skip counts if lightheaded.',
    steps: [
      'Between two things. Soften the jaw. Drop the shoulders away from the ears.',
      'One longer out-breath… again… leave the last call at the door — no replay.',
      'Soft face. Soft hands on the desk. Come empty-handed to whatever is next.',
      'Optional: name one next small thing. Or just breathe.',
      'You are between. Ready when you are.',
    ],
    easier: 'Three easy out-breaths. No story.',
    tier: 'hero',
  },
  {
    id: 'demo-lighter-60s',
    kind: 'breathe',
    title: 'Sixty Seconds',
    label: 'Breathe',
    focus: 'Something lighter',
    cue: 'Just one minute',
    durationSec: 60,
    durationLabel: '1 min',
    band: 'any',
    bands: ['any'],
    when: 'Something lighter',
    homeLine: 'No problem. Something lighter? Just 60 seconds of breathing.',
    done: 'Nice. A small reset counts.',
    rest: "I'll be here when you need me.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: [
      'Just sit. Soften the shoulders.',
      'Breathe in gently… and out a little longer.',
      'One more easy round. Done.',
    ],
    // Decline / soft-bias only — never compete as band primary (LOGIC-EXPANSION)
    tier: 'micro',
  },
  {
    id: 'demo-evening-breathe',
    kind: 'breathe',
    title: 'Evening Unclench Breath',
    label: 'Breathe',
    focus: 'Release the day',
    cue: 'Wherever you are',
    durationSec: 180,
    durationLabel: '3 min',
    band: 'evening',
    bands: ['evening'],
    when: 'End of workday',
    homeLine: "Long day? Let's breathe it out.",
    done: "Nice. That's your moment for this evening.",
    rest: "I'll check in again before bed.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: [
      'The workday can stay where it is. Unclench the jaw. Drop the shoulders.',
      'Soften the forehead, the eyes, the hands, the belly.',
      'Longer exhales — five easy rounds.',
      'Optional: one true thing you appreciate today. Skip if it feels forced.',
      "Done working for now. You're here.",
    ],
    easier: 'Breath only, about 2 minutes.',
    tier: 'hero',
  },
  {
    id: 'demo-night-breathe',
    kind: 'breathe',
    title: 'Wind Down',
    label: 'Breathe',
    focus: 'Before rest',
    cue: 'Audio preferred · captions ok',
    durationSec: 120,
    durationLabel: '2 min',
    band: 'night',
    bands: ['night', 'evening'],
    when: 'Night · one wind-down card',
    homeLine: 'Wind Down — two softer minutes. Captions if the room is quiet.',
    done: 'Dark is enough. Rest when you’re ready.',
    rest: 'Sleep well, *{name}.*',
    safety: 'Soften or skip counts if lightheaded. Side-lying is fine.',
    steps: [
      'Evening. Soften the eyes. Longer out-breath.',
      'In soft… longer out. No holds. Let the silence stay.',
      'Nothing to fix. Dark is enough. Rest when ready.',
    ],
    easier: 'Three longer exhales, no count.',
    tier: 'hero',
  },
  {
    id: 'demo-midday-desk-yoga',
    kind: 'desk_move',
    title: 'Neck & Shoulders',
    label: 'Desk move',
    focus: 'At your chair',
    cue: 'Right at your chair',
    durationSec: 120,
    durationLabel: '2 min',
    band: 'midday',
    bands: ['midday', 'afternoon'],
    when: 'Sitting a while',
    homeLine: "You've been sitting a while. Neck and shoulders, 2 minutes, right at your chair?",
    done: "Nice. That's your midday moment.",
    rest: "I'll check in again this afternoon.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: [
      'Sit tall. Let your shoulders drop away from your ears.',
      'Slowly tilt your right ear toward your right shoulder.',
      'Now the left side. Breathe into the stretch.',
      'Roll your shoulders back, five slow circles.',
      'Sit tall. One breath. Ready for the next part of your day.',
    ],
    easier: 'Shoulder rolls only.',
    tier: 'hero',
  },
  {
    id: 'dy-eyes-gaze',
    kind: 'eyes',
    title: 'Eye Ease',
    label: 'Eyes',
    focus: 'Screen fatigue',
    cue: 'Look away from the screen',
    durationSec: 90,
    durationLabel: '90s',
    band: 'midday',
    bands: ['midday', 'afternoon'],
    when: 'Screen fatigue',
    homeLine: 'Eye Ease — ninety silent seconds off the glass.',
    done: 'Eyes eased. Back when you’re ready.',
    rest: 'Come back when the screen gets loud.',
    safety: 'Soft blink — no strain. Stop if a headache worsens; rest the eyes closed.',
    steps: [
      'Look away from the screen — a wall, a window, or the far side of the room. Soften the eyes.',
      'Slow blink… blink… blink. No staring. Let the lids feel heavy for a moment.',
      'Gaze farther still. Easy breath. Nowhere else for ninety seconds.',
      'Optional: soft palms over closed eyes. Soft darkness. No pressure.',
      'Open softly. Eyes eased. Back to the glass when you are ready.',
    ],
    easier: 'Far gaze and three breaths only.',
    tier: 'hero',
  },
  {
    id: 'dy-jaw-temple',
    kind: 'desk_move',
    title: 'Jaw & Temple Soften',
    label: 'Desk move',
    focus: 'Screen clench',
    cue: 'Seated at desk',
    durationSec: 150,
    durationLabel: '2.5 min',
    band: 'dawn',
    bands: ['dawn', 'midday'],
    when: 'Jaw tight from the screen',
    homeLine: 'Jaw tight from the screen? Soften — two and a half minutes.',
    done: 'Softer face. Carry it lightly.',
    rest: "I'll be here when it creeps back.",
    safety: 'No cracking force. If anything feels sharp or off, ease out and rest.',
    steps: [
      'Unclench the jaw. Let the tongue rest soft.',
      'Optional: tiny temple circles with fingertips.',
      'Tiny yes… tiny no… easy range only.',
      'One longer out-breath. Soft face.',
      'Rest. You’re good.',
    ],
    easier: 'Unclench + one longer exhale.',
    tier: 'hero',
  },
  {
    id: 'dy-wrist-hand',
    kind: 'desk_move',
    title: 'Wrists & Neck',
    label: 'Desk move',
    focus: 'After typing',
    cue: 'Hands off the keys',
    durationSec: 120,
    durationLabel: '2 min',
    band: 'any',
    bands: ['midday', 'afternoon', 'any'],
    when: 'After typing',
    homeLine: 'Wrists & Neck — two silent minutes. Tiny ranges, including the neck.',
    done: 'Wrists and neck soft. Done.',
    rest: 'Come back after the next block.',
    safety: 'Tiny ranges. Stop if sharp pain or tingling persists — rest the hands open.',
    steps: [
      'Hands off the keys. Soften the jaw. Small moves only.',
      'Slow wrist circles — one way, then the other. Easy.',
      'Open the fingers… soft fists… open again.',
      'Tip left ear to left shoulder — a little. Breathe. Back to centre.',
      'Same to the right — a little. No force.',
      'Sit tall and easy. Wrists and neck soft. Done.',
    ],
    easier: 'Wrists only — skip the neck if it feels wrong.',
    tier: 'hero',
  },
  {
    id: 'dy-upper-back',
    kind: 'desk_move',
    title: 'Upper-Back Unfold',
    label: 'Desk move',
    focus: 'Posture ease',
    cue: 'At your chair',
    durationSec: 180,
    durationLabel: '3 min',
    band: 'afternoon',
    bands: ['midday', 'afternoon'],
    when: 'Mid-afternoon posture',
    homeLine: 'Mid-afternoon posture. Three minutes to unfold the upper back.',
    done: 'A little more space. Nice.',
    rest: "I'll check in again this evening.",
    safety: 'Pain-free reach only. If anything feels sharp or off, ease out and rest.',
    steps: [
      'Sit tall. Soften the ribs — tall without stiff.',
      'Hands behind the chair or elbows soft back. Breathe into the chest.',
      'Four easy breaths in that open shape.',
      'Thread the fingers forward — curtain stretch. Soft neck.',
      'Release. Drop the shoulders. One breath.',
    ],
    easier: 'Sit tall + shoulder rolls only.',
    tier: 'hero',
  },
  {
    id: 'demo-afternoon-walk',
    kind: 'walk',
    title: 'Take a Walk',
    label: 'Walk',
    focus: 'Timer-led · easy pace',
    cue: 'Corridor · no GPS',
    durationSec: 180,
    durationLabel: '3 min',
    band: 'afternoon',
    bands: ['afternoon'],
    when: 'Afternoon dip',
    homeLine: 'Take a Walk — three silent minutes. The timer says when you’re done.',
    done: 'Walk complete. One easy breath at the chair.',
    rest: "I'll check in again this evening.",
    safety: 'Watch your surroundings. Pause if it isn’t safe; resume or end kindly.',
    steps: [
      'Stand. Three minutes on the clock. Easy pace. Leave the desk.',
      'Notice the feet. Soft hands. Soft jaw.',
      'Turn back when you’re roughly halfway — the timer still runs.',
      'Easy return. Notice the air.',
      'Arrive at the chair. One easy breath. Walk complete.',
    ],
    easier: 'If you can’t leave the desk, Settle In where you are.',
    needsLeaveDesk: true,
    tier: 'hero',
  },
  {
    id: 'wk-water-loop',
    kind: 'walk',
    title: 'Water & Walk',
    label: 'Walk',
    focus: 'Timer-led · easy pace',
    cue: 'Hydration + move',
    durationSec: 240,
    durationLabel: '4 min',
    band: 'afternoon',
    bands: ['afternoon', 'midday'],
    when: 'Hydration + short walk',
    homeLine: 'Water and a short walk — four minutes on the clock?',
    done: 'Watered and walked. Soft reset.',
    rest: 'Come back when the afternoon dips again.',
    safety: 'Watch surroundings. If anything feels sharp or off, ease out and rest.',
    steps: [
      'Stand. Four minutes on the clock — water if you want, walk either way.',
      'Refill or sip if available. Then easy corridor pace.',
      'Soft jaw. Soft hands. Timer holds the shape.',
      'Turn back when it feels about halfway.',
      'Arrive. One breath at the chair.',
    ],
    easier: 'Sip at desk + Sixty Seconds.',
    needsLeaveDesk: true,
    tier: 'hero',
  },
  {
    id: 'demo-clear-head',
    kind: 'clear_head',
    title: 'Clear Head',
    label: 'Clear head',
    focus: 'Set one aside',
    cue: 'Seated at your desk',
    durationSec: 120,
    durationLabel: '2 min',
    band: 'any',
    bands: ['any', 'midday', 'afternoon'],
    when: 'Mind looping at the desk',
    homeLine: 'Clear Head — two minutes. Set one loop aside, not forever.',
    done: 'Clear enough. Begin when you’re ready.',
    rest: 'Come back whenever it builds up again.',
    safety: 'A soft pause — not a fix. Stop anytime.',
    steps: [
      'Mind looping is allowed. We’ll set one thing aside — not forever, just for now.',
      'Soften the eyes. Feel the chair. Name one loop quietly, then place it to the side.',
      'In soft… longer out. The rest can wait.',
      'Back to the room — one sound, one color, both feet.',
      'Clear enough. Begin when you’re ready.',
    ],
    easier: 'One longer exhale and “aside” — no need to name it.',
    tier: 'hero',
  },
  {
    id: 'demo-clear-room',
    kind: 'clear_head',
    title: 'Back to the Room',
    label: 'Clear head',
    focus: 'Soft · concrete',
    cue: 'Eyes open · at the desk',
    durationSec: 150,
    durationLabel: '2.5 min',
    band: 'any',
    bands: ['any', 'midday', 'afternoon'],
    when: 'Screen noise / overstimulation',
    homeLine: 'Screen noise? Come back to the room — two minutes.',
    done: "You're here. That's enough.",
    rest: 'Come back whenever the screen gets loud again.',
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: [
      'Stay with the room. Soft eyes.',
      'A few things you can see from here…',
      'Something your hands can feel — the chair, the desk edge…',
      'One sound in the space…',
      'One slow breath at the desk. You’re here. That’s enough.',
    ],
    easier: 'Three things you see + one breath.',
    tier: 'hero',
  },
  {
    id: 'ch-after-hard-call',
    kind: 'clear_head',
    title: 'After the Call',
    label: 'Clear head',
    focus: 'Settle · no replay',
    cue: 'At your desk, if you can',
    durationSec: 120,
    durationLabel: '2 min',
    band: 'any',
    bands: ['any', 'afternoon', 'evening'],
    when: 'Tough meeting just ended',
    homeLine: 'After the Call — two minutes. You don’t have to solve it here.',
    done: 'Kind and clear — or silence. Either is fine.',
    rest: 'Reply when ready — or silence. Either is fine.',
    safety: 'A soft pause — not therapy. Stop anytime.',
    steps: [
      'The call is over. You need not solve it now. Soften the hands.',
      'Feel both feet. Soft jaw. Let the body settle first.',
      'In soft… out a little longer. No need to replay.',
      'One look at the real room — not the screen.',
      'Kind and clear — or quiet. Both are fine. You are here.',
    ],
    easier: 'Feet and three longer out-breaths only.',
    tier: 'hero',
  },
  {
    id: 'ch-soft-focus-return',
    kind: 'focus',
    title: 'Back to Focus',
    label: 'Focus',
    focus: 'After interrupt',
    cue: 'One thread in view',
    durationSec: 90,
    durationLabel: '90s',
    band: 'midday',
    bands: ['dawn', 'midday', 'afternoon'],
    when: 'After an interrupt',
    homeLine: 'Back to Focus — ninety silent seconds on one thread.',
    done: 'Begin when you’re ready — just that.',
    rest: 'Come back after the next ping.',
    safety: 'A soft pause. Stop anytime — no hustle.',
    steps: [
      'Soft return. Choose the next small thing. Leave the rest dimmed.',
      'In for four… out for six… while that one stays in view.',
      'Soft shoulders. Soft eyes on one thread.',
      'Begin when you’re ready — just that.',
    ],
    easier: 'Skip the count. One longer exhale, then start.',
    tier: 'hero',
  },
  {
    id: 'ch-goodnight-desk',
    kind: 'transition',
    title: 'Kind Exit',
    label: 'Transition',
    focus: 'Close the day',
    cue: 'End of the desk day',
    durationSec: 120,
    durationLabel: '2 min',
    band: 'evening',
    bands: ['evening', 'night'],
    when: 'Leave office / close laptop',
    homeLine: 'Kind Exit — two minutes. Three soft cues, then you’re done working.',
    done: 'Kind exit — you’re done working for now.',
    rest: 'Sleep well when you’re ready.',
    safety: 'Soften only. Stop anytime.',
    steps: [
      'Work can stay where it is. Soften the jaw. Drop the shoulders.',
      'Longer on the out-breath… leave it as you breathe out… again.',
      'Close the laptop in the mind too. Evening gets a softer voice. Kind exit — you are done for now.',
    ],
    easier: 'Soften the jaw, drop the shoulders, one longer out-breath.',
    tier: 'hero',
  },

  {
    id: 'dy-soft-stretch-stand',
    kind: 'desk_move',
    title: 'Rise & Open',
    label: 'Desk move',
    focus: 'Stand · open',
    cue: 'Beside the chair',
    durationSec: 120,
    durationLabel: '2 min',
    band: 'afternoon',
    bands: ['midday', 'afternoon', 'any'],
    when: 'After a long sit',
    homeLine: 'Rise & Open — two silent minutes beside the chair. No deep backbend.',
    done: 'You’re open. The chair can wait a second.',
    rest: "I'll be here when you sit again.",
    safety: 'Soft ranges only — no deep backbend. Stop if dizzy; sit and rest. A hand on the desk is fine.',
    steps: [
      'Stand clear of the chair. Soften the knees. Hands rest.',
      'Arms float overhead — soft ribs, longer out-breath. No backbend.',
      'Hands to the hips. A tiny chest lift. Eyes soft forward. Jaw soft.',
      'One foot steps back — soft hip flexor, left. Tiny range.',
      'Switch — hip flexor, right. Same soft length.',
      'Step together. Soft shake. One exhale. You’re open.',
    ],
    easier: 'Hold the desk for balance. Skip the hip flexors, or sit anytime.',
    tier: 'hero',
  },
  {
    id: 'listen-kit-soft',
    kind: 'breathe',
    title: 'Soft Listening',
    label: 'Listen',
    focus: 'Audio required',
    cue: 'Audio required',
    durationSec: 180,
    durationLabel: '3 min',
    band: 'any',
    bands: ['any', 'evening', 'night'],
    when: 'Quiet listen with soft sound',
    homeLine: 'Soft Listening — three quiet minutes with sound (Welcome Kit earbuds). If it’s loud, Settle In instead.',
    done: 'Soft listening — you’re here.',
    rest: 'Come back when you want the hush again.',
    safety: 'Soften or skip holds if lightheaded. Skip the shoulder roll if the shoulders complain.',
    steps: [
      'Find a quiet pocket if you can. Soften the eyes, or leave them half-open. Let the shoulders drop.',
      'Feel the chair, or the floor under your feet. Hands rest easy. A little longer on the way out.',
      'Stay with the sound. Soft in… longer out — no force, just listening.',
      'If it feels good, a tiny shoulder roll — once each way — then still again.',
      'Let the count go. Notice the quieter space that showed up.',
      'When you’re ready, open the eyes. You’re here.',
    ],
    easier: 'If the room is loud or you skip sound, choose Settle In instead.',
    tier: 'hero',
    kitTied: true,
    audioSrc: '/audio/soft-listening-bed.mp3',
  },

  // ——— Micros (8) — Quick glue ———
  {
    id: 'micro-jaw',
    kind: 'desk_move',
    title: 'Jaw Drop',
    label: 'Quick',
    focus: '30 seconds',
    cue: 'Anytime clench',
    durationSec: 30,
    durationLabel: '30 sec',
    band: 'any',
    bands: ['any'],
    when: 'Anytime clench',
    homeLine: 'Jaw drop — thirty soft seconds.',
    done: 'Softer. Enough.',
    rest: "I'll be here.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: ['Unclench the jaw. Tongue soft.', 'One longer out-breath.', 'Done.'],
    tier: 'micro',
  },
  {
    id: 'micro-blink',
    kind: 'eyes',
    title: 'Soft Blink',
    label: 'Quick',
    focus: '40 seconds',
    cue: 'Screen',
    durationSec: 40,
    durationLabel: '40 sec',
    band: 'any',
    bands: ['midday', 'afternoon', 'any'],
    when: 'Eye fatigue quick',
    homeLine: 'Soft blinks — under a minute.',
    done: 'Eyes easier.',
    rest: "I'll be here.",
    safety: 'No strain. Soft blinks only.',
    steps: ['Look away. Slow blink ×5.', 'Look far once.', 'One breath. Done.'],
    tier: 'micro',
  },
  {
    id: 'micro-sip',
    kind: 'transition',
    title: 'Sip & Soften',
    label: 'Quick',
    focus: '45 seconds',
    cue: 'At the desk',
    durationSec: 45,
    durationLabel: '45 sec',
    band: 'any',
    bands: ['any'],
    when: 'Hydration pause',
    homeLine: 'Sip and soften — forty-five seconds.',
    done: 'A small pause counts.',
    rest: "I'll be here.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: ['Sip water if it’s there.', 'One longer out-breath.', 'Soft shoulders. Done.'],
    tier: 'micro',
  },
  {
    id: 'micro-shoulder',
    kind: 'desk_move',
    title: 'Shoulder Melt',
    label: 'Quick',
    focus: '45 seconds',
    cue: 'Typing spike',
    durationSec: 45,
    durationLabel: '45 sec',
    band: 'any',
    bands: ['any'],
    when: 'Typing spike',
    homeLine: 'Shoulders up? Melt them — forty-five seconds.',
    done: 'Dropped. Good.',
    rest: "I'll be here.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: ['Exhale — melt the shoulders.', 'Again. And once more.', 'Soft. Done.'],
    tier: 'micro',
  },
  {
    id: 'micro-feet',
    kind: 'breathe',
    title: 'Feel Both Feet',
    label: 'Quick',
    focus: '30 seconds',
    cue: 'Ground',
    durationSec: 30,
    durationLabel: '30 sec',
    band: 'any',
    bands: ['any'],
    when: 'Anxiety edge',
    homeLine: 'Feel both feet — thirty seconds.',
    done: 'Here. Enough.',
    rest: "I'll be here.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: ['Press both feet into the floor.', 'Notice. Release.', 'One breath. Done.'],
    tier: 'micro',
  },
  {
    id: 'micro-stand',
    kind: 'desk_move',
    title: 'Stand Once',
    label: 'Quick',
    focus: '40 seconds',
    cue: 'Long sit',
    durationSec: 40,
    durationLabel: '40 sec',
    band: 'any',
    bands: ['afternoon', 'any'],
    when: 'Long sit',
    homeLine: 'Stand once — forty seconds.',
    done: 'Stood. Soft reset.',
    rest: "I'll be here.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: ['Stand. Roll the shoulders.', 'One easy breath.', 'Sit when ready.'],
    tier: 'micro',
  },
  {
    id: 'micro-name-one',
    kind: 'clear_head',
    title: 'Name One',
    label: 'Quick',
    focus: '50 seconds',
    cue: 'Overwhelm',
    durationSec: 50,
    durationLabel: '50 sec',
    band: 'any',
    bands: ['any'],
    when: 'Overwhelm',
    homeLine: 'Name one loop — under a minute.',
    done: 'Named. Quieter.',
    rest: "I'll be here.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: ['Name one loop once.', 'Set it aside.', 'One longer breath. Done.'],
    tier: 'micro',
  },
  {
    id: 'micro-unmute-check',
    kind: 'transition',
    title: 'Before Unmute',
    label: 'Quick',
    focus: '40 seconds',
    cue: 'Before you speak',
    durationSec: 40,
    durationLabel: '40 sec',
    band: 'any',
    bands: ['any', 'midday'],
    when: 'Before unmute',
    homeLine: 'Before unmute — forty soft seconds.',
    done: 'Ready when you are.',
    rest: "I'll be here.",
    safety: 'If anything feels sharp or off, ease out and rest.',
    steps: ['Soften the jaw. Drop the shoulders.', 'One longer out-breath.', 'Unmute when ready.'],
    tier: 'micro',
  },
];

export const HEROES = DEMOS.filter((d) => d.tier === 'hero');
export const MICROS = DEMOS.filter((d) => d.tier === 'micro');

export const DEMO_BY_ID = Object.fromEntries(DEMOS.map((d) => [d.id, d])) as Record<
  string,
  DemoSession
>;

/** Phase 1 UI pool — Wellness final 12 + lighter decline glue. Not a 13th hero. */
export const P1_POOL_IDS = [
  'dy-eyes-gaze',            // Eye Ease
  'br-between-calls',        // Between Calls
  'ch-after-hard-call',      // After the Call
  'ch-soft-focus-return',    // Back to Focus
  'dy-wrist-hand',           // Wrists & Neck
  'demo-afternoon-walk',     // Take a Walk
  'dy-soft-stretch-stand',   // Rise & Open
  'demo-clear-head',         // Clear Head
  'ch-goodnight-desk',       // Kind Exit
  'listen-kit-soft',         // Soft Listening · kitTied · audio required
  'demo-night-breathe',      // Wind Down (one card — not a second evening breathe)
  'demo-dawn-breathe',       // Settle In · zero-history default
  'demo-lighter-60s',        // decline only — not one of the 12
] as const;

export const P1_POOL: DemoSession[] = P1_POOL_IDS.map((id) => DEMO_BY_ID[id]).filter(Boolean);

/** Heroes in the P1 pool (excludes lighter micro) — Sessions list + ranker primary pool */
export const P1_HEROES = P1_POOL.filter((d) => d.id !== 'demo-lighter-60s');


/** Band → default home session id (baseline before ranker) */
export const BAND_SESSION: Record<string, string> = {
  dawn: 'demo-dawn-breathe',
  midday: 'dy-eyes-gaze',
  afternoon: 'demo-afternoon-walk',
  evening: 'ch-goodnight-desk',
  night: 'demo-night-breathe',
};

/** Kind row shortcuts on Home */
/** Home kind rows — P1 pool only (SPEC-P1-LIBRARY-CAP) */
export const KIND_SESSION: Partial<Record<SessionKind, string>> = {
  breathe: 'demo-dawn-breathe',
  desk_move: 'dy-wrist-hand',
  eyes: 'dy-eyes-gaze',
  walk: 'demo-afternoon-walk',
  clear_head: 'demo-clear-head',
  focus: 'ch-soft-focus-return',
  transition: 'ch-goodnight-desk',
};

export function interpolate(text: string, name: string): string {
  const n = name.trim() || 'friend';
  return text.replace(/\{name\}/g, n);
}

export function parseEmphasis(text: string): { text: string; em: boolean }[] {
  const parts: { text: string; em: boolean }[] = [];
  const re = /\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), em: false });
    parts.push({ text: m[1], em: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), em: false });
  return parts.length ? parts : [{ text, em: false }];
}

/** Player presentation family */
export function playerFamily(kind: SessionKind): 'breathe' | 'clear_head' | 'walk' | 'move' {
  if (kind === 'breathe' || kind === 'focus') return 'breathe';
  if (kind === 'clear_head') return 'clear_head';
  if (kind === 'walk') return 'walk';
  return 'move';
}
