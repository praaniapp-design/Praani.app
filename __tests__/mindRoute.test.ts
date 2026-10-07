import fs from 'fs'
import path from 'path'
import { MIND_TAGS, MOODS, SITUATIONS } from '../moment/content/mind'
import { RESETS, RESET_BY_ID } from '../moment/content/resets'
import { needsFor, recommend, situationsFor, taggedTracks } from '../moment/logic/mindRoute'

const now = new Date(2026, 9, 7, 12, 0)
const json = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/audio/resets/manifest.json'), 'utf8'))

describe('mind tags', () => {
  it('every track tagged; manifest.json tags mirror MIND_TAGS', () => {
    for (const t of RESETS) {
      expect(MIND_TAGS[t.id]).toBeDefined()
      const j = json.find((x: { id: string }) => x.id === t.id)
      expect({ mood: j.mood, situation: j.situation, need: j.need }).toEqual(MIND_TAGS[t.id])
    }
  })
  it('every situation has at least one track', () => {
    for (const s of SITUATIONS) expect(taggedTracks().some((t) => t.situation.includes(s.id))).toBe(true)
  })
})

describe('every path yields a valid track, no dead ends', () => {
  for (const m of MOODS) {
    it(m.id, () => {
      const sits = situationsFor(m.id)
      expect(sits.length).toBeGreaterThan(0)
      for (const s of sits) {
        const needs = needsFor(m.id, s.id)
        expect(needs.length).toBeGreaterThan(0)
        for (const n of needs) {
          const r = recommend({ mood: m.id, situation: s.id, need: n.id }, { now })
          expect(RESET_BY_ID[r.track.id]).toBeDefined()
          expect(r.track.situation).toContain(s.id)
          expect(r.track.need).toContain(n.id)
          expect(r.fit).toBe('strong')
          expect(r.alts.length).toBeGreaterThan(0)
          expect(r.alts.map((a) => a.id)).not.toContain(r.track.id)
          expect(r.reflection.length).toBeGreaterThan(10)
        }
      }
    })
  }
})

describe('diversity + context', () => {
  it('distinct top tracks across main situations', () => {
    const tops = new Set(SITUATIONS.map((s) => {
      const t = taggedTracks().find((x) => x.situation.includes(s.id))!
      return recommend({ mood: t.mood[0], situation: s.id }, { now }).track.id
    }))
    expect(tops.size).toBeGreaterThanOrEqual(13)
  })
  it('anti-repeat demotes a track done today', () => {
    const a = { mood: 'upset' as const, situation: 'someone_upset' as const, need: 'let_go' as const }
    const first = recommend(a, { now }).track.id
    const second = recommend(a, { now, doneToday: new Set([first]) }).track.id
    expect(second).not.toBe(first)
  })
  it('mood-only falls back honestly', () => {
    const r = recommend({ mood: 'okay' }, { now })
    expect(['close', 'fallback']).toContain(r.fit)
  })
  it('reflection reads naturally', () => {
    expect(recommend({ mood: 'overwhelmed', situation: 'too_much', need: 'clear' }, { now }).reflection)
      .toBe('A lot is landing at once, and you want to get clear.')
  })
})
