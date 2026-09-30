/**
 * Thin in-memory adapter for the Moment session player.
 * Avoids pulling the full praani-app zustand store into wellness.
 */
import { useSyncExternalStore } from 'react'
import type { SessionKind } from '../content/sessions'
import type { TimeBand } from '../theme/tokens'

export type HomeMode = 'prompt' | 'lighter' | 'later' | 'done' | 'rest'

export type SessionLogEntry = {
  id: string
  kind: SessionKind
  completedAtISO: string
  durationSec: number
  source: string
}

type MomentSessionState = {
  softPalette: boolean
  timeOverride: TimeBand | null
  coachLinesOn: boolean
  favorites: string[]
  isOnline: boolean
  hubReturnTo: string | null
  homeMode: HomeMode
  lastCompletedSessionId: string | null
  completedCount: number
  doneDots: number[]
  sessionLog: SessionLogEntry[]
}

type MomentSessionActions = {
  setSoftPalette: (v: boolean) => void
  setTimeOverride: (t: TimeBand | null) => void
  setCoachLinesOn: (v: boolean) => void
  toggleFavorite: (id: string) => void
  setOnline: (v: boolean) => void
  setHubReturnTo: (path: string | null) => void
  setHomeMode: (m: HomeMode) => void
  setLastCompletedSessionId: (id: string | null) => void
  markDotDone: (dot: number) => void
  recordCompletion: () => void
  appendSessionLog: (entry: SessionLogEntry) => void
}

type Store = MomentSessionState & MomentSessionActions

const FAVORITE_CAP = 12

let state: MomentSessionState = {
  softPalette: false,
  timeOverride: null,
  coachLinesOn: true,
  favorites: [],
  isOnline: true,
  hubReturnTo: null,
  homeMode: 'prompt',
  lastCompletedSessionId: null,
  completedCount: 0,
  doneDots: [],
  sessionLog: [],
}

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function setState(partial: Partial<MomentSessionState>) {
  state = { ...state, ...partial }
  emit()
}

export const momentSessionStore: Store = {
  get softPalette() {
    return state.softPalette
  },
  get timeOverride() {
    return state.timeOverride
  },
  get coachLinesOn() {
    return state.coachLinesOn
  },
  get favorites() {
    return state.favorites
  },
  get isOnline() {
    return state.isOnline
  },
  get hubReturnTo() {
    return state.hubReturnTo
  },
  get homeMode() {
    return state.homeMode
  },
  get lastCompletedSessionId() {
    return state.lastCompletedSessionId
  },
  get completedCount() {
    return state.completedCount
  },
  get doneDots() {
    return state.doneDots
  },
  get sessionLog() {
    return state.sessionLog
  },

  setSoftPalette: (v) => setState({ softPalette: v }),
  setTimeOverride: (t) => setState({ timeOverride: t }),
  setCoachLinesOn: (v) => setState({ coachLinesOn: v }),
  toggleFavorite: (id) => {
    const cur = state.favorites
    if (cur.includes(id)) {
      setState({ favorites: cur.filter((x) => x !== id) })
      return
    }
    const next = [...cur, id]
    if (next.length > FAVORITE_CAP) next.shift()
    setState({ favorites: next })
  },
  setOnline: (v) => setState({ isOnline: v }),
  setHubReturnTo: (path) => setState({ hubReturnTo: path }),
  setHomeMode: (m) => setState({ homeMode: m }),
  setLastCompletedSessionId: (id) => setState({ lastCompletedSessionId: id }),
  markDotDone: (dot) => {
    if (state.doneDots.includes(dot)) return
    setState({ doneDots: [...state.doneDots, dot] })
  },
  recordCompletion: () => setState({ completedCount: state.completedCount + 1 }),
  appendSessionLog: (entry) =>
    setState({ sessionLog: [...state.sessionLog, entry].slice(-200) }),
}

function getSnapshot(): MomentSessionState {
  return state
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Selector hook mirroring useAppStore((s) => …) without zustand. */
export function useMomentSessionStore<T>(selector: (s: Store) => T): T {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  // Re-bind getters/actions onto current snap for selector convenience
  const view = Object.assign({}, snap, {
    setSoftPalette: momentSessionStore.setSoftPalette,
    setTimeOverride: momentSessionStore.setTimeOverride,
    setCoachLinesOn: momentSessionStore.setCoachLinesOn,
    toggleFavorite: momentSessionStore.toggleFavorite,
    setOnline: momentSessionStore.setOnline,
    setHubReturnTo: momentSessionStore.setHubReturnTo,
    setHomeMode: momentSessionStore.setHomeMode,
    setLastCompletedSessionId: momentSessionStore.setLastCompletedSessionId,
    markDotDone: momentSessionStore.markDotDone,
    recordCompletion: momentSessionStore.recordCompletion,
    appendSessionLog: momentSessionStore.appendSessionLog,
  }) as Store
  return selector(view)
}

export function getMomentSessionState(): Store {
  return momentSessionStore
}
