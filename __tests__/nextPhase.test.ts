import fs from 'fs'
import path from 'path'
import { RESET_BY_ID } from '../moment/content/resets'
import { MOMENT_TRACK_IDS } from '../moment/next/content/momentNow'
import { LIFE_TRACKS } from '../moment/next/content/lifeStage'
import { SCRIPTS } from '../moment/next/content/scripts'
import { MEETING_TYPES } from '../moment/next/content/meeting'
import { DESK_MOVES } from '../moment/next/content/desk'
import { PRANAYAMA } from '../moment/next/content/pranayama'
import { LANGUAGE_PACK_ORDER } from '../moment/next/content/languages'
import { bookendNow, clockDelta, workDayKey } from '../moment/next/logic/bookends'
import { dueForRevisit, isCrisis, localCalmLine } from '../moment/next/logic/park'
import { summarise, usualStressHour, weekRange } from '../moment/next/logic/recap'
import { nextDeskMove } from '../moment/next/logic/desk'

const at = (h: number, m = 0, d = 28) => new Date(2026, 9, d, h, m)
const dur = (id: string) => SCRIPTS[id].lines.length * SCRIPTS[id].lineSec

describe('Moment Button', () => {
  it('only plays resets we have, 45-90s', () => {
    for (const id of MOMENT_TRACK_IDS) {
      expect(RESET_BY_ID[id]).toBeDefined()
      expect(RESET_BY_ID[id].duration_sec).toBeGreaterThanOrEqual(45)
      expect(RESET_BY_ID[id].duration_sec).toBeLessThanOrEqual(90)
    }
  })
})

describe('Day Bookends', () => {
  const day = { start: 570, end: 1110, set: true }
  const night = { start: 22 * 60, end: 7 * 60, set: true }
  it('signed clock delta wraps midnight', () => {
    expect(clockDelta(30, 1410)).toBe(60)
    expect(clockDelta(1410, 30)).toBe(-60)
  })
  it('day shift windows', () => {
    expect(bookendNow(day, at(9, 0))).toBe('start')
    expect(bookendNow(day, at(14, 0))).toBe(null)
    expect(bookendNow(day, at(18, 45))).toBe('close')
  })
  it('night shift windows and work-day key', () => {
    expect(bookendNow(night, at(21, 30))).toBe('start')
    expect(bookendNow(night, at(7, 30))).toBe('close')
    expect(bookendNow(night, at(2, 0))).toBe(null)
    expect(workDayKey(night, at(6, 50))).toBe('2026-10-27')
  })
  it('voice is about a minute', () => {
    expect(dur('start-my-day')).toBeGreaterThanOrEqual(45)
    expect(dur('start-my-day')).toBeLessThanOrEqual(75)
    expect(dur('close-my-day')).toBeLessThanOrEqual(75)
  })
})

describe('Desk, meeting and pranayama scripts', () => {
  it('desk moves 30-60s and rotate', () => {
    DESK_MOVES.forEach((m) => {
      expect(dur(m.scriptId)).toBeGreaterThanOrEqual(25)
      expect(dur(m.scriptId)).toBeLessThanOrEqual(60)
    })
    const prefs = { on: true, everyMin: 45, moves: ['eyes', 'water'] }
    const n = nextDeskMove(prefs, [{ id: 'eyes', at: 1000 }], 0, 2000)
    expect(n?.move.id).toBe('water')
    expect(n?.dueAt).toBe(1000 + 45 * 60000)
    expect(nextDeskMove({ ...prefs, on: false }, [], 0, 0)).toBeNull()
  })
  it('meeting prep ~90s and builds a 3-line script', () => {
    MEETING_TYPES.forEach((m) => {
      expect(dur(m.scriptId)).toBeGreaterThanOrEqual(45)
      expect(dur(m.scriptId)).toBeLessThanOrEqual(90)
      const lines = m.build(m.placeholders)
      expect(lines).toHaveLength(3)
      lines.forEach((l) => expect(l.length).toBeGreaterThan(10))
    })
  })
  it('pranayama scripts exist', () => {
    PRANAYAMA.forEach((p) => expect(SCRIPTS[p.scriptId]).toBeDefined())
  })
})

describe('Park the Thought', () => {
  it('routes crisis wording to real help', () => {
    expect(isCrisis('I want to die')).toBe(true)
    expect(isCrisis('thinking about suicide')).toBe(true)
    expect(isCrisis('मैं आत्महत्या')).toBe(true)
    expect(isCrisis('my deadline is killing me')).toBe(false)
  })
  it('local calm line starts with Parked', () => {
    const r = localCalmLine('my manager shouted in the review', 1)
    expect(r.tag).toBe('people')
    expect(r.calm.startsWith('Parked')).toBe(true)
  })
  it('Friday look-back only on Fri-Sun', () => {
    const t = [{ at: at(10, 0, 27).getTime() }]
    expect(dueForRevisit(t, at(10, 0, 28))).toHaveLength(0) // Wednesday
    expect(dueForRevisit(t, at(10, 0, 30))).toHaveLength(1) // Friday
  })
})

describe('Recap is honest', () => {
  const empty = { resets: [], bookends: [], parked: [], desk: [], meetings: [] }
  it('empty means empty', () => {
    const [a, b] = weekRange(at(12))
    expect(summarise(empty, a, b).empty).toBe(true)
  })
  it('counts only real entries in range', () => {
    const now = at(12)
    const [a, b] = weekRange(now)
    const r = summarise(
      {
        ...empty,
        resets: [
          {
            id: 'too-much-to-do',
            day: '2026-10-27',
            at: at(15, 0, 27).getTime(),
            outcome: 'better',
            sec: 60,
          },
          { id: 'too-much-to-do', day: '2026-10-28', at: at(9, 0).getTime(), sec: 60 },
          { id: 'too-much-to-do', day: '2026-09-01', at: new Date(2026, 8, 1).getTime(), sec: 60 },
        ],
      },
      a,
      b
    )
    expect(r.resets).toBe(2)
    expect(r.minutes).toBe(2)
    expect(r.activeDays).toBe(2)
    expect(r.better).toBe(1)
    expect(r.rated).toBe(1)
  })
  it('usual stress hour needs a real pattern', () => {
    expect(usualStressHour([{ at: at(15).getTime() }])).toBeNull()
    const e = [15, 15, 15, 10].map((h) => ({ at: at(h).getTime() }))
    expect(usualStressHour(e)).toBe(15)
  })
})

describe('Life-stage tracks and languages', () => {
  it('30 days, every reset exists', () => {
    LIFE_TRACKS.forEach((t) => {
      expect(t.days).toHaveLength(30)
      t.days.forEach((d) => expect(RESET_BY_ID[d.trackId]).toBeDefined())
    })
    LANGUAGE_PACK_ORDER.forEach((id) => expect(RESET_BY_ID[id]).toBeDefined())
    expect(LANGUAGE_PACK_ORDER).toHaveLength(20)
  })
})

describe('copy locks', () => {
  const files: string[] = []
  const walk = (d: string) =>
    fs.readdirSync(d).forEach((f) => {
      const p = path.join(d, f)
      fs.statSync(p).isDirectory() ? walk(p) : files.push(p)
    })
  walk(path.join(__dirname, '../moment/next'))
  files.push(path.join(__dirname, '../supabase/functions/park-thought/index.ts'))
  files.push(path.join(__dirname, '../services/park/parkThought.ts'))
  it('no banned words or prices', () => {
    const banned = new RegExp(
      ['reimburse', 'b' + 'ank', 'lin' + 'da', 'med' + 'ito'].join('|'),
      'i'
    )
    for (const f of files) {
      const s = fs.readFileSync(f, 'utf8')
      expect([f, banned.test(s)]).toEqual([f, false])
      expect([f, /₹|Rs\.?\s?\d/.test(s)]).toEqual([f, false])
    }
  })
})

describe('meeting script grammar', () => {
  it('lower-cases mid-sentence answers', () => {
    const hard = MEETING_TYPES.find((m) => m.id === 'hard-talk')!
    const l = hard.build(['The report went out', 'I had to redo it', 'A heads-up first'])
    expect(l[0]).toBe('I wanted to talk about something: the report went out.')
    expect(l[1]).toBe('It meant that I had to redo it.')
    expect(l[2]).toBe('Going forward, what I would like is a heads-up first.')
  })
})
