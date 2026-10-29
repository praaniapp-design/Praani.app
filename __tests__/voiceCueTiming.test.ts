import durations from '../data/yoga/voice/clip-durations.json'
import source from '../data/yoga/voice/yoga-voice-source.json'
import { ALL_VOICE_SESSIONS } from '../data/yoga/voice/voiceSessions'
import { VoiceSessionClock } from '../engine/voiceSessionClock'
import { phaseVoicePlan, breatheVoiceTechniqueIds } from '../utils/breatheVoicePlan'

const dur = durations as Record<string, number>
const GAP = 0.4 // seconds of air kept after a cue before the next one

describe('yoga cues fire exactly on the on-screen step and fit their window', () => {
  it.each(ALL_VOICE_SESSIONS.map((s) => [s.id, s] as const))(
    '%s: clock events land on step starts and hold marks',
    (_id, s) => {
      let t = 0
      const log: { kind: string; i: number; at: number }[] = []
      const clock = new VoiceSessionClock(
        s.steps.map((x) => ({ sec: x.sec, holdAtSec: x.hold ? x.holdAtSec : undefined })),
        {
          onStep: (i) => log.push({ kind: 'step', i, at: t }),
          onHold: (i) => log.push({ kind: 'hold', i, at: t }),
        },
        () => t
      )
      clock.start()
      const total = s.steps.reduce((a, x) => a + x.sec, 0)
      while (t <= (total + 2) * 1000) {
        t += 100
        clock.tick()
      }
      let start = 0
      s.steps.forEach((x, i) => {
        const st = log.find((l) => l.kind === 'step' && l.i === i)
        expect(st).toBeDefined()
        expect(Math.abs(st!.at - start * 1000)).toBeLessThanOrEqual(100)
        if (x.hold) {
          const h = log.find((l) => l.kind === 'hold' && l.i === i)
          expect(h).toBeDefined()
          expect(Math.abs(h!.at - (start + x.holdAtSec!) * 1000)).toBeLessThanOrEqual(100)
        }
        start += x.sec
      })
    }
  )

  it('every rendered cue ends before the next cue or the step ends (never talks over)', () => {
    const problems: string[] = []
    for (const s of ALL_VOICE_SESSIONS)
      for (const x of s.steps) {
        const enter = dur[x.enter]
        if (enter === undefined) continue // not rendered yet: the step stays mute
        const nextAt = x.hold ? x.holdAtSec! : x.sec
        if (enter + GAP > nextAt)
          problems.push(`${s.id}/${x.key}: enter ${enter}s > ${nextAt}s window`)
        if (x.hold && dur[x.hold] !== undefined && x.holdAtSec! + dur[x.hold] + GAP > x.sec)
          problems.push(`${s.id}/${x.key}: hold cue runs past step end`)
      }
    expect(problems).toEqual([])
  })
})

describe('Breathe cues fit their phase and the halfway cue never overlaps', () => {
  const B = source.breathe as Record<
    string,
    { steps: number[]; cues: (string | null)[]; mids: (string | null)[] }
  >
  it.each(breatheVoiceTechniqueIds())('%s', (id) => {
    const t = B[id]
    t.steps.forEach((ms, slot) => {
      const plan = phaseVoicePlan(id, slot, ms, t.steps)
      expect(plan.cue).toBe(t.cues[slot])
      const cue = plan.cue ? dur[plan.cue] : undefined
      const phase = ms / 1000
      if (cue !== undefined)
        expect(cue + (plan.mid ? GAP : 0)).toBeLessThanOrEqual(
          plan.mid ? plan.midAtMs / 1000 : phase + 0.5
        )
      if (plan.mid && dur[plan.mid] !== undefined) {
        expect(plan.midAtMs).toBe(Math.round(ms / 2))
        expect(plan.midAtMs / 1000 + dur[plan.mid]).toBeLessThanOrEqual(phase)
      }
    })
  })
})
