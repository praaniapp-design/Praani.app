import fs from 'fs'
import path from 'path'
import { MIND_TAGS, MOODS, SITUATIONS } from '../moment/content/mind'
import { RESETS, RESET_BY_ID } from '../moment/content/resets'
import { needsFor, recommend, situationsFor, taggedTracks } from '../moment/logic/mindRoute'
import { availableAt, timeBlockFor } from '../moment/logic/routeReset'

const now = new Date(2026, 9, 7, 12, 0)
const json = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../assets/audio/resets/manifest.json'), 'utf8')
)

describe('mind tags', () => {
  it('every track tagged; manifest.json tags mirror MIND_TAGS', () => {
    for (const t of RESETS) {
      expect(MIND_TAGS[t.id]).toBeDefined()
      const j = json.find((x: { id: string }) => x.id === t.id)
      expect({ mood: j.mood, situation: j.situation, need: j.need }).toEqual(MIND_TAGS[t.id])
    }
  })
  it('every situation has at least one track', () => {
    for (const s of SITUATIONS) {
      expect(taggedTracks().some((t) => t.situation.includes(s.id))).toBe(true)
    }
  })
})

describe('every path yields a valid track, no dead ends', () => {
  for (const m of MOODS) {
    it(m.id, () => {
      const sits = situationsFor(m.id, undefined, now)
      expect(sits.length).toBeGreaterThan(0)
      for (const s of sits) {
        const needs = needsFor(m.id, s.id, undefined, now)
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
    const tops = new Set(
      SITUATIONS.map((s) => {
        const t = taggedTracks().find((x) => x.situation.includes(s.id))!
        return recommend({ mood: t.mood[0], situation: s.id }, { now }).track.id
      })
    )
    expect(tops.size).toBeGreaterThanOrEqual(13)
  })
  it('anti-repeat demotes a track done today', () => {
    const a = {
      mood: 'upset' as const,
      situation: 'someone_upset' as const,
      need: 'let_go' as const,
    }
    const first = recommend(a, { now }).track.id
    const second = recommend(a, { now, doneToday: new Set([first]) }).track.id
    expect(second).not.toBe(first)
  })
  it('mood-only (not "okay") falls back honestly', () => {
    const r = recommend({ mood: 'worried' }, { now })
    expect(['close', 'fallback']).toContain(r.fit)
  })
  it('"Okay, just need a reset" goes straight to the time-of-day reset', () => {
    expect(recommend({ mood: 'okay' }, { now }).track.id).toBe(
      'midday-reset-without-losing-momentum'
    )
    expect(recommend({ mood: 'okay' }, { now: new Date(2026, 9, 7, 23, 0) }).track.id).toBe(
      'the-day-is-over'
    )
    expect(recommend({ mood: 'okay' }, { now: new Date(2026, 9, 7, 7, 0) }).track.id).toBe(
      'start-your-day-with-clarity'
    )
  })
  it('reflection reads naturally', () => {
    expect(
      recommend({ mood: 'overwhelmed', situation: 'too_much', need: 'clear' }, { now }).reflection
    ).toBe('A lot is landing at once, and you want to get clear.')
  })
})

describe('time-locked tracks never leave their time window (every path × 5 times)', () => {
  const TIMES = [7, 12, 15, 19, 23].map((h) => new Date(2026, 9, 7, h, 30))
  const LOCKED = RESETS.filter((t) => t.time_locked)
  it('locks the time-named tracks', () => {
    expect(LOCKED.map((t) => t.id).sort()).toEqual([
      'before-sleep-park-tomorrow',
      'before-the-inbox-opens',
      'end-of-the-day-leave-work-where-it-is',
      'get-the-afternoon-back',
      'midday-reset-without-losing-momentum',
      'on-the-way-home',
      'start-your-day-with-clarity',
      'stop-replaying-the-day',
      'the-day-is-over',
      'the-last-screen-of-the-day',
      'working-late-again',
      'write-tomorrows-first-task',
    ])
  })
  for (const at of TIMES) {
    it(`${at.getHours()}:30`, () => {
      const block = timeBlockFor(at)
      const ok = (id: string) => {
        const t = RESET_BY_ID[id]
        return !t.time_locked || t.time_blocks.includes(block)
      }
      let paths = 0
      for (const m of MOODS) {
        const sits = situationsFor(m.id, undefined, at)
        if (m.id === 'okay') {
          const r = recommend({ mood: m.id }, { now: at })
          expect(ok(r.track.id)).toBe(true)
          r.alts.forEach((a) => expect(ok(a.id)).toBe(true))
        }
        for (const s of sits) {
          const needs = needsFor(m.id, s.id, undefined, at)
          expect(needs.length).toBeGreaterThan(0) // no dead ends
          for (const n of needs) {
            paths++
            const r = recommend({ mood: m.id, situation: s.id, need: n.id }, { now: at })
            expect(ok(r.track.id)).toBe(true)
            r.alts.forEach((a) => expect(ok(a.id)).toBe(true))
            expect(r.track.situation).toContain(s.id)
          }
        }
      }
      expect(paths).toBeGreaterThan(60)
    })
  }
  it('every noon path (94 in the audit, 138 with content-v2 batch 1, 167 with batch 2) × 5 times: never a locked track outside its window', () => {
    let checked = 0
    // The audit's 94 paths = every mood → situation → need combination with time locks ignored.
    const all = taggedTracks().map((t) => ({ ...t, time_locked: false, window: '' }))
    for (const m of MOODS) {
      for (const s of situationsFor(m.id, all, now)) {
        for (const n of needsFor(m.id, s.id, all, now)) {
          for (const at of TIMES) {
            const block = timeBlockFor(at)
            const r = recommend({ mood: m.id, situation: s.id, need: n.id }, { now: at })
            for (const t of [r.track, ...r.alts]) {
              expect(!t.time_locked || t.time_blocks.includes(block)).toBe(true)
              expect(availableAt(t, at)).toBe(true)
            }
            checked++
          }
        }
      }
    }
    expect(checked).toBe(184 * 5) // 167 + 3 batch-3 + 14 batch-4 tag combinations
  })
})

describe('v2: second tracks get heard within a situation', () => {
  const wed = new Date(2026, 9, 7, 12, 0)
  it.each([
    ['overwhelmed', 'urgent', 'when-everything-feels-urgent'],
    ['scattered', 'cant_focus', 'when-you-cant-focus'],
    ['worried', 'about_to_reply', 'before-you-reply'],
  ])('%s / %s: primary first, then a fresh second track', (mood, sit, primary) => {
    const first = recommend({ mood: mood as never, situation: sit as never }, { now: wed })
    expect(first.track.id).toBe(primary)
    const again = recommend(
      { mood: mood as never, situation: sit as never },
      { now: wed, doneToday: new Set([primary]), log: [{ id: primary, day: 'x', at: 1 }] }
    )
    expect(again.track.id).not.toBe(primary)
    expect(again.track.situation).toContain(sit)
    const nextDay = recommend(
      { mood: mood as never, situation: sit as never },
      { now: wed, log: [{ id: primary, day: 'y', at: 1 }] }
    )
    expect(nextDay.track.id).not.toBe(primary)
  })
  it('falls back to Just Need a Reset as quick alt', () => {
    const r = recommend({ mood: 'okay' }, { now: wed })
    expect(r.alts.map((a) => a.id)).toContain('just-need-a-reset')
  })
})
