/**
 * Deterministic resolver: axis vector → ranked cards → one answer.
 *
 * No AI, no free text, no randomness. Same answers always produce the same
 * result, which is what makes the output reviewable by a content owner.
 */
import { getGuideCard } from '../data/mindGuide/cards'
import { getGuideQuestion } from '../data/mindGuide/questions'
import { getSituation } from '../data/mindGuide/situations'
import { DEFAULT_AXIS } from '../data/mindGuide/types'
import type {
  AxisPartial,
  AxisState,
  GuideCard,
  GuideQuestion,
  GuideResult,
  Situation,
} from '../data/mindGuide/types'

/** Number of axes a card declares that agree with the current state. */
function matchScore(card: GuideCard, axis: AxisState): number | null {
  const entries = Object.entries(card.match) as [keyof AxisState, string][]
  let hits = 0
  for (const [key, value] of entries) {
    if (axis[key] !== value) {
      return null
    }
    hits++
  }
  if (card.excludeWhen) {
    const bad = Object.entries(card.excludeWhen) as [keyof AxisState, string][]
    if (bad.some(([key, value]) => axis[key] === value)) {
      return null
    }
  }
  // Specificity matters: a card written for two axes beats a generic one.
  return hits * 1000 + card.weight
}

function rankSlot(
  slot: GuideCard['slot'],
  pool: GuideCard[],
  axis: AxisState,
  boost: Record<string, number>
): GuideCard | undefined {
  let best: GuideCard | undefined
  let bestScore = -Infinity
  for (const card of pool) {
    if (card.slot !== slot) {
      continue
    }
    const score = matchScore(card, axis)
    if (score == null) {
      continue
    }
    const total = score + (boost[card.id] ?? 0)
    if (total > bestScore) {
      bestScore = total
      best = card
    }
  }
  return best
}

/** Fallback so a `now` card is always produced, even on an odd axis vector. */
function fallbackNow(pool: GuideCard[], leadId?: string): GuideCard | undefined {
  const lead = leadId ? pool.find((c) => c.id === leadId && c.slot === 'now') : undefined
  if (lead) {
    return lead
  }
  return pool.filter((c) => c.slot === 'now').sort((a, b) => b.weight - a.weight)[0]
}

export function resolveGuide(situationId: string, axis: AxisState): GuideResult | null {
  const situation = getSituation(situationId)
  if (!situation) {
    return null
  }
  const pool = situation.cardPool.map(getGuideCard).filter((c): c is GuideCard => c != null)

  const boost = situation.boost ?? {}
  const now = rankSlot('now', pool, axis, boost) ?? fallbackNow(pool, situation.lead)
  if (!now) {
    return null
  }

  // A script is only useful when another person is involved.
  const say = axis.target === 'person' ? rankSlot('say', pool, axis, boost) : undefined
  const later = rankSlot('later', pool, axis, boost)

  return {
    now,
    say,
    later: later && later.id !== now.id ? later : undefined,
  }
}

/** Apply an answer's axis values onto the running state. */
export function applyAnswer(axis: AxisState, set: AxisPartial): AxisState {
  return { ...axis, ...set }
}

export function questionsForSituation(situation: Situation): GuideQuestion[] {
  return situation.questions.map(getGuideQuestion).filter((q): q is GuideQuestion => q != null)
}

export function initialAxis(): AxisState {
  return { ...DEFAULT_AXIS }
}

/** Total minutes the produced plan asks for — shown so users can commit. */
export function totalMinutes(result: GuideResult): number {
  return result.now.timeMin + (result.say?.timeMin ?? 0)
}
