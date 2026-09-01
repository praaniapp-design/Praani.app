import { JOURNEY_BOSS_SCOLDED } from './bossScolded'
import { JOURNEY_CANNOT_STOP_WORRYING } from './cannotStopWorrying'
import { JOURNEY_PUTTING_OFF } from './puttingThingsOff'
import { JOURNEY_HARSH_SELF_TALK } from './harshSelfTalk'
import type { CbtJourney, CbtQuestionNode, CbtSolutionCard } from './types'
import { parseCardsTarget } from './types'

export type { CbtJourney, CbtSolutionCard, CbtQuestionNode, CbtCardKind, CbtOption } from './types'
export { parseCardsTarget } from './types'

export const CBT_JOURNEYS: CbtJourney[] = [
  JOURNEY_BOSS_SCOLDED,
  JOURNEY_CANNOT_STOP_WORRYING,
  JOURNEY_PUTTING_OFF,
  JOURNEY_HARSH_SELF_TALK,
]

const BY_ID = new Map(CBT_JOURNEYS.map((j) => [j.id, j]))

export function getCbtJourney(id: string): CbtJourney | undefined {
  return BY_ID.get(id)
}

export function getCbtNode(journey: CbtJourney, nodeId: string): CbtQuestionNode | undefined {
  return journey.nodes.find((n) => n.id === nodeId)
}

export function getCbtCards(journey: CbtJourney, cardIds: string[]): CbtSolutionCard[] {
  return cardIds
    .map((id) => journey.cards.find((c) => c.id === id))
    .filter((c): c is CbtSolutionCard => c != null)
}

export function resolveCbtNext(
  journey: CbtJourney,
  next: string
):
  | { type: 'question'; node: CbtQuestionNode }
  | { type: 'cards'; cards: CbtSolutionCard[] }
  | null {
  const cardIds = parseCardsTarget(next)
  if (cardIds) {
    const cards = getCbtCards(journey, cardIds)
    if (cards.length === 0) {
      return null
    }
    return { type: 'cards', cards }
  }
  const node = getCbtNode(journey, next)
  if (!node) {
    return null
  }
  return { type: 'question', node }
}
