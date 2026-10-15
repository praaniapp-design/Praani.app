/**
 * Map Moment demo session → MomentSession player (new Praani time-based content).
 * Does not open old BreathingSession / PoseLibrary / WalkSession / MindGuideHub / ListenHome.
 */
import type { DemoSession } from './content/sessions'

export type MomentNavTarget = {
  route: 'MomentSession'
  params: { sessionId: string; t?: string }
}

export function resolveMomentSessionNav(session: DemoSession): MomentNavTarget {
  return {
    route: 'MomentSession',
    params: { sessionId: session.id },
  }
}
