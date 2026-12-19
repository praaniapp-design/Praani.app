import { getVisibleTechniques } from '../../data/breathingTechniques'
import {
  breatheClipIds,
  breatheIntroFor,
  breatheVoiceReady,
  breatheVoiceTechniqueIds,
  phaseVoicePlan,
} from '../breatheVoicePlan'
import source from '../../data/yoga/voice/yoga-voice-source.json'

describe('breatheVoicePlan', () => {
  const clips = source.clips as Record<string, { text: string; maxSec: number }>
  it('visible list is exactly the voiced 8', () => {
    expect(
      getVisibleTechniques()
        .map((t) => t.id)
        .sort()
    ).toEqual(breatheVoiceTechniqueIds().sort())
  })
  it('covers the 8 visible techniques and every clip is authored', () => {
    expect(breatheVoiceTechniqueIds().sort()).toHaveLength(8)
    for (const id of breatheVoiceTechniqueIds()) {
      for (const c of breatheClipIds(id)) expect(clips[c]).toBeTruthy()
    }
  })
  it('cue budgets fit inside each real phase and match app timings', () => {
    for (const id of breatheVoiceTechniqueIds()) {
      const tech = getVisibleTechniques().find((t) => t.id === id)!
      expect(tech).toBeTruthy()
      tech.steps.forEach((ms, slot) => {
        const p = phaseVoicePlan(id, slot, ms, [...tech.steps])
        if (ms === 0) {
          expect(p.cue).toBeNull()
          return
        }
        if (p.cue) expect(clips[p.cue].maxSec * 1000).toBeLessThanOrEqual(ms - 100)
        if (p.mid) {
          expect(ms).toBeGreaterThanOrEqual(7000)
          expect(p.midAtMs).toBe(Math.round(ms / 2))
          expect(clips[p.mid].maxSec * 1000).toBeLessThanOrEqual(ms / 2)
        }
      })
    }
  })
  it('stays silent if app timing differs from the clip timing', () => {
    expect(phaseVoicePlan('box', 0, 4000, [5000, 4000, 4000, 4000]).cue).toBeNull()
  })
  it('box has the bottom hold, 4-7-8 has none', () => {
    expect(phaseVoicePlan('box', 3, 4000).cue).toBe('b-hold')
    expect(phaseVoicePlan('deep-calm', 3, 0).cue).toBeNull()
  })
  it('speaks only when every phase cue is rendered; intro falls back to the generic one', () => {
    const all = new Set(['b-in', 'b-out', 'b-hold', 'b-outro', 'b-intro'])
    expect(breatheVoiceReady('box', (c) => all.has(c))).toBe(true)
    expect(breatheVoiceReady('bhramari', (c) => all.has(c))).toBe(false)
    expect(breatheIntroFor('box', (c) => all.has(c))).toBe('b-intro')
    expect(breatheIntroFor('box', () => true)).toBe('bi-box')
  })
})
