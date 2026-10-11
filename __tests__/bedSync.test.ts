import {
  createBedSync,
  FADE_IN_MS,
  FADE_OUT_MS,
  PRE_ROLL_MS,
  type Clock,
  type Track,
} from '../moment/audio/bedSync'
import {
  bedGain,
  clampLevel,
  loadBedSettings,
  saveBedSettings,
  __resetBedMem,
} from '../moment/state/bedSettings'

function fakeClock() {
  let t = 0
  let q: { at: number; fn: () => void; id: number }[] = []
  let n = 0
  const clock: Clock = {
    setTimeout: (fn, ms) => {
      const id = ++n
      q.push({ at: t + ms, fn, id })
      return id
    },
    clearTimeout: (h) => {
      q = q.filter((e) => e.id !== h)
    },
  }
  const advance = (ms: number) => {
    const end = t + ms
    for (;;) {
      q.sort((a, b) => a.at - b.at)
      const e = q[0]
      if (!e || e.at > end) {
        break
      }
      q.shift()
      t = e.at
      e.fn()
    }
    t = end
  }
  return { clock, advance, now: () => t }
}

function rec(name: string, log: string[], now: () => number) {
  const tr: Track & { vol: number; playing: boolean } = {
    vol: -1,
    playing: false,
    play() {
      tr.playing = true
      log.push(`${now()} ${name}.play`)
    },
    pause() {
      tr.playing = false
      log.push(`${now()} ${name}.pause`)
    },
    stop() {
      tr.playing = false
      log.push(`${now()} ${name}.stop`)
    },
    setVolume(v) {
      tr.vol = v
    },
  }
  return tr
}

function setup(level = 1, withBed = true) {
  const c = fakeClock()
  const log: string[] = []
  const voice = rec('voice', log, c.now)
  const bed = rec('bed', log, c.now)
  const s = createBedSync({ voice, bed: withBed ? bed : null, level, clock: c.clock })
  return { ...c, log, voice, bed, s }
}

describe('music bed ⇄ voice sync', () => {
  it('bed starts 1 s before the voice and fades in over 1 s', () => {
    const { s, advance, voice, bed, log } = setup()
    s.start()
    expect(log).toEqual(['0 bed.play'])
    expect(bed.vol).toBe(0)
    advance(PRE_ROLL_MS / 2)
    expect(voice.playing).toBe(false)
    expect(bed.vol).toBeCloseTo(0.5, 5)
    advance(PRE_ROLL_MS / 2)
    expect(log).toEqual(['0 bed.play', `${PRE_ROLL_MS} voice.play`])
    expect(bed.vol).toBe(1)
    expect(FADE_IN_MS).toBe(1000)
    expect(s.phase).toBe('playing')
  })

  it('bed keeps looping while the voice plays, then fades out over 1.5 s and stops', () => {
    const { s, advance, bed, log, now } = setup()
    s.start()
    advance(PRE_ROLL_MS + 60_000)
    expect(bed.playing).toBe(true)
    expect(bed.vol).toBe(1)
    s.voiceEnded()
    expect(s.phase).toBe('tail')
    advance(FADE_OUT_MS / 2)
    expect(bed.vol).toBeCloseTo(0.5, 5)
    expect(bed.playing).toBe(true)
    advance(FADE_OUT_MS / 2)
    expect(bed.vol).toBe(0)
    expect(log[log.length - 1]).toBe(`${now()} bed.stop`)
    expect(s.phase).toBe('done')
  })

  it('pause and resume move both together', () => {
    const { s, advance, voice, bed } = setup()
    s.start()
    advance(PRE_ROLL_MS + 5000)
    s.pause()
    expect(voice.playing).toBe(false)
    expect(bed.playing).toBe(false)
    expect(s.phase).toBe('paused')
    s.resume()
    expect(voice.playing).toBe(true)
    expect(bed.playing).toBe(true)
    expect(s.phase).toBe('playing')
  })

  it('pausing during the pre-roll freezes the fade; resume continues it and the voice still waits its turn', () => {
    const { s, advance, voice, bed } = setup()
    s.start()
    advance(400)
    s.pause()
    const v = bed.vol
    advance(5000)
    expect(bed.vol).toBe(v)
    expect(voice.playing).toBe(false)
    s.resume()
    advance(599)
    expect(voice.playing).toBe(false)
    advance(1)
    expect(voice.playing).toBe(true)
    expect(bed.vol).toBe(1)
  })

  it('stop (leaving the screen) cuts both at once, even mid-fade', () => {
    const { s, advance, voice, bed } = setup()
    s.start()
    advance(PRE_ROLL_MS + 1000)
    s.voiceEnded()
    advance(300)
    s.stop()
    expect(voice.playing).toBe(false)
    expect(bed.playing).toBe(false)
    expect(s.phase).toBe('stopped')
    advance(5000)
    expect(bed.playing).toBe(false)
  })

  it('respects the user level (50–100%)', () => {
    const { s, advance, bed } = setup(0.5)
    s.start()
    advance(PRE_ROLL_MS)
    expect(bed.vol).toBe(0.5)
  })

  it('bed off or missing: the voice starts immediately and nothing waits', () => {
    for (const [lvl, withBed] of [
      [0, true],
      [1, false],
    ] as const) {
      const { s, voice, bed } = setup(lvl, withBed)
      s.start()
      expect(voice.playing).toBe(true)
      expect(bed.playing).toBe(false)
      s.voiceEnded()
      expect(s.phase).toBe('done')
    }
  })
})

describe('Background music setting', () => {
  beforeEach(() => __resetBedMem())
  it('defaults ON at 100%, clamps the level to 50–100%, off = gain 0', async () => {
    const d = await loadBedSettings()
    expect(d).toEqual({ enabled: true, level: 1 })
    expect(clampLevel(0.2)).toBe(0.5)
    expect(clampLevel(3)).toBe(1)
    const s = await saveBedSettings({ level: 0.75 })
    expect(bedGain(s)).toBe(0.75)
    expect(bedGain(await saveBedSettings({ enabled: false }))).toBe(0)
    __resetBedMem()
    expect(await loadBedSettings()).toEqual({ enabled: false, level: 0.75 })
  })
})
