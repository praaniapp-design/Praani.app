/**
 * Map Moment demo session → existing wellness MainStack routes.
 * Keeps auth / membership / walk paths intact — does not open a parallel player.
 */
import type { DemoSession, SessionKind } from './content/sessions'

export type MomentNavTarget =
  | { route: 'BreathingSession'; params: { techniqueId: string; durationSec?: number } }
  | { route: 'WalkSession'; params: { targetMinutes?: number } }
  | { route: 'WalkHome'; params?: undefined }
  | { route: 'PoseLibrary'; params: { officeChair?: boolean } }
  | { route: 'MindGuideHub'; params?: undefined }
  | { route: 'MeditoHome'; params?: undefined }
  | { route: 'BreathingScreen'; params?: undefined }

const BREATHE_BY_ID: Record<string, { techniqueId: string; durationSec: number }> = {
  'demo-dawn-breathe': { techniqueId: 'diaphragmatic', durationSec: 90 },
  'demo-night-breathe': { techniqueId: 'long-exhale', durationSec: 180 },
  'demo-lighter-60s': { techniqueId: 'physiological-sigh', durationSec: 60 },
  'br-focus-426': { techniqueId: 'coherent', durationSec: 150 },
  'br-between-calls': { techniqueId: 'physiological-sigh', durationSec: 90 },
  'br-wind-down': { techniqueId: 'long-exhale', durationSec: 180 },
}

const KIND_FALLBACK: Record<SessionKind, MomentNavTarget> = {
  breathe: { route: 'BreathingSession', params: { techniqueId: 'box', durationSec: 120 } },
  focus: { route: 'BreathingSession', params: { techniqueId: 'coherent', durationSec: 150 } },
  transition: {
    route: 'BreathingSession',
    params: { techniqueId: 'physiological-sigh', durationSec: 90 },
  },
  desk_move: { route: 'PoseLibrary', params: { officeChair: true } },
  eyes: { route: 'PoseLibrary', params: { officeChair: true } },
  walk: { route: 'WalkSession', params: { targetMinutes: 3 } },
  clear_head: { route: 'MindGuideHub' },
}

export function resolveMomentSessionNav(session: DemoSession): MomentNavTarget {
  if (session.id === 'demo-afternoon-walk' || session.kind === 'walk') {
    const mins = Math.max(1, Math.round(session.durationSec / 60))
    return { route: 'WalkSession', params: { targetMinutes: mins } }
  }
  if (session.id === 'listen-kit-soft' || session.kitTied) {
    return { route: 'MeditoHome' }
  }
  const mapped = BREATHE_BY_ID[session.id]
  if (mapped) {
    return { route: 'BreathingSession', params: mapped }
  }
  if (session.kind === 'breathe' || session.kind === 'focus' || session.kind === 'transition') {
    return {
      route: 'BreathingSession',
      params: {
        techniqueId: BREATHE_BY_ID[session.id]?.techniqueId ?? 'box',
        durationSec: session.durationSec,
      },
    }
  }
  return KIND_FALLBACK[session.kind] ?? KIND_FALLBACK.breathe
}
