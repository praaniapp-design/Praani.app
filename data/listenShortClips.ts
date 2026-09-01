import type { ListenEssentialSession } from '../types/listenEssentials'

/** Free guided clips under 6 minutes — important / micro resets first. */
export const SHORT_CLIP_MAX_MS = 6 * 60 * 1000

export function getShortClipSessions(sessions: ListenEssentialSession[]): ListenEssentialSession[] {
  return sessions
    .filter((s) => s.isFree && s.durationMs > 0 && s.durationMs <= SHORT_CLIP_MAX_MS)
    .slice()
    .sort((a, b) => {
      if (a.durationMs !== b.durationMs) {
        return a.durationMs - b.durationMs
      }
      return a.title.localeCompare(b.title)
    })
}
