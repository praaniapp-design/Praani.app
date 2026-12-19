/** Desk Body Timer scheduling: which move is next and when, from prefs + what was done. Pure. */
import { DESK_MOVES, type DeskMove } from '../content/desk'
import type { DeskDone, DeskPrefs } from '../state/nextStore'

export function nextDeskMove(
  prefs: DeskPrefs,
  log: DeskDone[],
  sinceMs: number,
  _now: number
): { move: DeskMove; dueAt: number } | null {
  if (!prefs.on) return null
  const moves = DESK_MOVES.filter((m) => prefs.moves.includes(m.id))
  if (!moves.length) return null
  const last = log.length ? log[log.length - 1] : undefined
  const from = Math.max(sinceMs, last?.at ?? 0)
  const lastIdx = last ? moves.findIndex((m) => m.id === last.id) : -1
  const move = moves[(lastIdx + 1) % moves.length]
  return { move, dueAt: from + prefs.everyMin * 60000 }
}

export function isDue(n: { dueAt: number } | null, now: number): boolean {
  return !!n && now >= n.dueAt
}
