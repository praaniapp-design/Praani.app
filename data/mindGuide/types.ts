/**
 * Mind Guide engine — axis-driven, deterministic situation guidance.
 *
 * Replaces the v1 per-situation decision trees. Instead of hand-wiring every
 * path to a card bundle, questions set *axis values*, and a resolver ranks a
 * shared card library against the resulting axis vector.
 *
 * Coverage comes from reusing question modules and cards across situations;
 * correctness stays auditable because every card declares what it matches.
 *
 * Frameworks referenced internally only (CBT check-the-facts, PST, worry tree,
 * behavioural activation, DBT interpersonal skills). Card wording is original.
 */

/** How much the person can actually influence the thing right now. */
export type ControlAxis = 'act_now' | 'act_later' | 'no_control'

/** Body/affect load — decides whether we regulate before we advise. */
export type IntensityAxis = 'steady' | 'activated' | 'flooded'

/** Where the knot points. Drives whether a script card is offered. */
export type TargetAxis = 'self' | 'person' | 'task' | 'unknown'

export type AxisState = {
  control: ControlAxis
  intensity: IntensityAxis
  target: TargetAxis
}

export type AxisPartial = Partial<AxisState>

/**
 * Result slots. Exactly one `now` card is shown large; `say` and `later`
 * are secondary and collapsed by default.
 */
export type CardSlot = 'now' | 'say' | 'later'

export type GuideCard = {
  id: string
  slot: CardSlot
  /** Imperative, 2–5 words. This is the answer. */
  title: string
  /** One sentence stating the move. No preamble. */
  action: string
  /** Optional concrete steps. Keep to 3 max. */
  steps?: string[]
  /** Verbatim wording the user can copy. Only for `say` slot. */
  script?: string[]
  /** Realistic minutes so the user can commit. */
  timeMin: number
  /** Axis values this card is written for. Unset axis = matches anything. */
  match: AxisPartial
  /** Hard exclusions — card is dropped if any axis matches. */
  excludeWhen?: AxisPartial
  /** Tie-breaker when several cards match equally. Higher wins. */
  weight: number
  /** Internal provenance for clinical review. Never shown to users. */
  sourceNote: string
}

export type GuideOption = {
  id: string
  /** 2–6 words. Long labels are the main reason v1 read like a webpage. */
  label: string
  /** Axis values this answer commits to. */
  set: AxisPartial
  /** Routes straight to the safety screen instead of scoring. */
  safety?: SafetyKind
}

export type GuideQuestion = {
  id: string
  /** Short and direct. Rendered large, one per screen. */
  prompt: string
  options: GuideOption[]
}

export type GuideDomain = 'work' | 'worry' | 'people' | 'self' | 'action' | 'body'

export type SafetyKind = 'self_harm' | 'abuse' | 'medical'

export type Situation = {
  id: string
  /** 2–4 words. Fits a grid tile without wrapping awkwardly. */
  title: string
  domain: GuideDomain
  /** Question module ids, asked in order. Keep to 2–3. */
  questions: string[]
  /** Candidate cards the resolver may draw from. */
  cardPool: string[]
  /** Extra weight for specific cards in this situation. */
  boost?: Record<string, number>
  /** Default next-step card when nothing more specific matches. */
  lead: string
}

export type GuideResult = {
  now: GuideCard
  say?: GuideCard
  later?: GuideCard
}

export const DOMAIN_LABEL: Record<GuideDomain, string> = {
  work: 'Work',
  worry: 'Worry',
  people: 'People',
  self: 'Self',
  action: 'Stuck',
  body: 'Right now',
}

/** Neutral starting vector before any question is answered. */
export const DEFAULT_AXIS: AxisState = {
  control: 'act_later',
  intensity: 'steady',
  target: 'unknown',
}
