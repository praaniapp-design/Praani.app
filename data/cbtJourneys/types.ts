/**
 * Prebuilt CBT / skills journeys — authored trees only (no AI, no free text).
 * Structures adapted from public clinical frameworks (CBT ABC, PST, DBT DEAR MAN /
 * check-the-facts, ACT choice point, worry decision tree). Card wording is original Praani copy.
 */

export type CbtCardKind = 'plan' | 'script' | 'reframe' | 'boundary' | 'park' | 'facts'

export type CbtSolutionCard = {
  id: string
  kind: CbtCardKind
  title: string
  /** One plain sentence — what this card is for */
  lead: string
  bullets: string[]
}

export type CbtOption = {
  id: string
  label: string
  /** Next question node id, or `cards:<cardId>` / `cards:id1+id2` */
  next: string
}

export type CbtQuestionNode = {
  id: string
  prompt: string
  /** Optional short helper under the question */
  hint?: string
  options: CbtOption[]
}

export type CbtJourney = {
  id: string
  /** Home / hub title — plain language */
  title: string
  /** One-line hook */
  subtitle: string
  domain: 'work' | 'worry' | 'avoid' | 'self'
  /** Internal provenance only */
  sourceNote: string
  startNodeId: string
  nodes: CbtQuestionNode[]
  cards: CbtSolutionCard[]
}

export function parseCardsTarget(next: string): string[] | null {
  if (!next.startsWith('cards:')) {
    return null
  }
  const raw = next.slice('cards:'.length)
  return raw
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean)
}
