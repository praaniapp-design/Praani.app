export const LIGHTER = 'No problem. Something lighter? Just 60 seconds of breathing.'
export const LATER = "I'll be here when you need me."

export const ONBOARDING = {
  welcome: 'Welcome to Praani',
  namePrompt: 'What should we call you?',
  nameHint: 'First name is perfect.',
  invitePrompt: 'Have an invite code?',
  inviteHint: 'Optional — for corporate members.',
  inviteSkip: 'Skip for now',
  consentTitle: 'A quick note on your data',
  consentBody:
    'We only keep what you share here — your name and optional invite code — so the experience feels personal. You can ask us to delete it anytime from Profile. No ads. No selling your data.',
  consentAgree: 'Continue',
  previewBadge: 'Preview member',
}

/**
 * LOCK: COPY-MEMBERSHIP-P1.md (Praani_Trainer) — wire exactly.
 * NEVER: reimbursement · bank · bank employee.
 */
export const MEMBERSHIP = {
  title: 'Corporate membership',
  kicker: 'For teams',

  /** Dual lead — detect via returnTo complete / completedCount ≥ 1 */
  leadAfterMoment: 'Keep your desk-day resets continuous.',
  leadFirstLook:
    'Calm built into the workday — eyes, walk, clear head, soft desk resets — short Moments when you need them.',

  benefits: [
    'Eyes, walk, clear head, and soft desk resets — not a yoga catalogue',
    'Clear-head pauses when the day gets loud',
    'Short Moments that fit between meetings',
  ],

  kitTitle: 'Welcome Kit included',
  kitBody:
    'Corporate ₹1,999 / financial year includes a Welcome Kit worth ₹1,500 (earbuds) — supports Soft Listening.',
  kitWorth: 'Worth ₹1,500 · earbuds',

  unlocksTitle: 'With membership',
  unlocks: [
    'Desk-day Moments that stay continuous',
    'Work email ₹1,999 until 31 March · Others ₹3,999 for 12 months',
    'Welcome Kit ₹1,500 (earbuds) supports Soft Listening',
  ],

  cta: 'See membership',
  /** Payment checkout (Razorpay) is out of this preview build — choice stays on-device. */
  ctaDone: 'Plan noted on this device',
  ctaDoneNext:
    'Corporate ₹1,999 or Public ₹3,999 — checkout opens when payment is live. Your choice is saved here. No charge yet.',
  signInTitle: 'Sign in',
  signInBody: 'Members sign in with mobile. Checkout opens when payment is live.',
  emailHint: 'Optional email — stays on this device for now',
  note: 'Work email ₹1,999 until 31 March · Others ₹3,999 for 12 months',

  /** Soft invite — complete rest (quiet secondary) */
  softInvite: 'Keep your desk-day resets.',
  softInviteCta: 'See membership',
  softInviteDismiss: 'Not now',

  /** Home chip after ≥1 completion */
  homeChipTitle: 'Welcome Kit',
  homeChipSub: 'Corporate ₹1,999 · Kit ₹1,500 · Soft Listening',
  homeChipCta: 'See membership',

  /** Progress secondary (never hard sell) */
  progressNudge: 'Membership keeps Moments continuous · Kit ₹1,500 →',
}

/**
 * Player-safe coach lines (COPY-MEMBERSHIP-P1 §4).
 * Never say membership / kit / ₹ / earbuds inside the session player.
 * On complete: at most one of these OR soft invite — not both.
 */
export const LISTEN_COACH = [
  'Listening soft makes the breath land deeper.',
  'Your desk Moments work even better when the sound is kind.',
  'Calm audio. Calm body. Same chair.',
  'When the voice is clear, the pause feels longer than it is.',
]

export const ERRORS = {
  quiet: 'Something went quiet',
  quietSub: "Let's head back to Your Moment.",
  offline: "You're offline",
  offlineSub: 'Text steps still work. Connect to sync later.',
  missingSession: "That session isn't here.",
  /** Ambient/VO fail — stay on captions; never upsell (CONTENT-FULL · QA S4.0d). */
  audioFail: "Audio couldn't load",
  audioFailSub: 'Follow the on-screen steps — they still guide you.',
  backHome: 'Back to Your Moment',
  tryAgain: 'Try again',
  exit: 'Exit',
}

/** Kind-aware value beat after rest, before soft invite (Product conversion P0). */
/** Kind value beat — COPY-COMPLETE-POLISH-P1 defaults (no kit/₹/membership). */
export const BELIEF_BY_KIND: Record<string, string> = {
  breathe: 'Longer on the out-breath — a quieter desk, same chair.',
  desk_move: 'Neck and shoulders — a little more space at your desk.',
  walk: 'Easy pace, clear head — the corridor was enough.',
  clear_head: "One loop set aside — more room for what's next.",
  eyes: 'A short rest from the screen — eyes softer.',
  focus: 'A calmer start before the next thread.',
  transition: 'A clean handoff between one face and the next.',
}

/** Zero-history Home ribbon — distinct from featured Settle In (SPEC-FIRST-60S). */
export const ZERO_HISTORY_MOMENT_LINE = 'Ninety soft seconds before the first ping.'

export const DOCK = {
  moment: 'Moment',
  home: 'Home',
  /** @deprecated warehouse list demoted — kept for sessions.tsx */
  sessions: 'Moments',
  progress: 'Progress',
  profile: 'You',
}
