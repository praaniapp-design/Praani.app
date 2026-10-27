/**
 * Music-bed ⇄ voice sync, pure and clock-injected so it is testable.
 *
 *   start(): bed starts at 0 and fades to its level over FADE_IN_MS; the voice starts PRE_ROLL_MS later.
 *   voice plays → bed loops underneath.
 *   voiceEnded(): bed fades to 0 over FADE_OUT_MS, then stops.
 *   pause()/resume(): both together (a pause during pre-roll or a fade freezes it; resume continues it).
 *   stop(): both stop at once (leaving the screen).
 * With the bed off (or failed to load) the voice starts immediately and nothing else changes.
 */
export const PRE_ROLL_MS = 1000
export const FADE_IN_MS = 1000
export const FADE_OUT_MS = 1500
export const RAMP_STEP_MS = 50

export interface Track {
  play(): void
  pause(): void
  stop(): void
  setVolume(v: number): void
}

export interface Clock {
  setTimeout(fn: () => void, ms: number): unknown
  clearTimeout(h: unknown): void
}

export type SyncPhase = 'idle' | 'preroll' | 'playing' | 'tail' | 'paused' | 'stopped' | 'done'

export interface BedSync {
  start(): void
  pause(): void
  resume(): void
  voiceEnded(): void
  stop(): void
  readonly phase: SyncPhase
  readonly bedVolume: number
}

export function createBedSync(o: {
  voice: Track
  bed: Track | null
  level: number
  clock?: Clock
}): BedSync {
  const clock: Clock = o.clock ?? {
    setTimeout: (f, ms) => setTimeout(f, ms),
    clearTimeout: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
  }
  const level = Math.max(0, Math.min(1, o.level))
  const bed = level > 0 ? o.bed : null
  let phase: SyncPhase = 'idle'
  let before: SyncPhase = 'idle' // phase to return to on resume
  let vol = 0
  let timer: unknown = null
  // A ramp or wait in progress, as remaining work so pause can freeze it.
  let pending:
    | { kind: 'preroll'; left: number }
    | { kind: 'ramp'; to: number; left: number; then?: () => void }
    | null = null

  const setVol = (v: number) => {
    vol = Math.max(0, Math.min(1, v))
    bed?.setVolume(vol)
  }
  const clear = () => {
    if (timer != null) {
      clock.clearTimeout(timer)
    }
    timer = null
  }

  function run() {
    clear()
    const p = pending
    if (!p) {
      return
    }
    if (p.kind === 'preroll') {
      const step = Math.min(RAMP_STEP_MS, p.left)
      timer = clock.setTimeout(() => {
        p.left -= step
        // fade-in rides alongside the pre-roll (FADE_IN_MS == PRE_ROLL_MS by default)
        setVol(level * Math.min(1, (PRE_ROLL_MS - p.left) / FADE_IN_MS))
        if (p.left <= 0) {
          pending = null
          setVol(level)
          phase = 'playing'
          o.voice.play()
        } else {
          run()
        }
      }, step)
      return
    }
    const step = Math.min(RAMP_STEP_MS, p.left)
    timer = clock.setTimeout(() => {
      const frac = step / p.left
      p.left -= step
      setVol(vol + (p.to - vol) * frac)
      if (p.left <= 0) {
        pending = null
        setVol(p.to)
        p.then?.()
      } else {
        run()
      }
    }, step)
  }

  return {
    get phase() {
      return phase
    },
    get bedVolume() {
      return vol
    },
    start() {
      if (phase !== 'idle') {
        return
      }
      if (!bed) {
        phase = 'playing'
        o.voice.play()
        return
      }
      setVol(0)
      bed.play()
      phase = 'preroll'
      pending = { kind: 'preroll', left: PRE_ROLL_MS }
      run()
    },
    pause() {
      if (phase !== 'preroll' && phase !== 'playing' && phase !== 'tail') {
        return
      }
      clear()
      before = phase
      phase = 'paused'
      if (before !== 'preroll' && before !== 'tail') {
        o.voice.pause()
      }
      bed?.pause()
    },
    resume() {
      if (phase !== 'paused') {
        return
      }
      phase = before
      bed?.play()
      if (phase === 'playing') {
        o.voice.play()
      }
      run()
    },
    voiceEnded() {
      if (phase === 'stopped' || phase === 'done') {
        return
      }
      if (!bed) {
        phase = 'done'
        return
      }
      clear()
      phase = 'tail'
      pending = {
        kind: 'ramp',
        to: 0,
        left: FADE_OUT_MS,
        then: () => {
          bed.stop()
          phase = 'done'
        },
      }
      run()
    },
    stop() {
      if (phase === 'stopped') {
        return
      }
      clear()
      pending = null
      o.voice.stop()
      bed?.stop()
      setVol(0)
      phase = 'stopped'
    },
  }
}
