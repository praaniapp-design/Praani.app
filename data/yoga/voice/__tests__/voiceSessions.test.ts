import source from '../yoga-voice-source.json'
import {
  ALL_VOICE_SESSIONS,
  clipIdsFor,
  formatSessionLength,
  isVoiceSessionReady,
  FREE_VOICE_SESSION_IDS,
} from '../voiceSessions'
import { pickMove, DEFAULT_WORK_HOURS } from '../moveForNow'
import fs from 'fs'
import path from 'path'

describe('voice yoga source data', () => {
  it('has the 14 sessions with the planned lengths', () => {
    expect(ALL_VOICE_SESSIONS).toHaveLength(14)
    const len = Object.fromEntries(ALL_VOICE_SESSIONS.map((s) => [s.id, s.totalSec]))
    expect(len['desk-neck']).toBe(120)
    expect(len['desk-between']).toBe(90)
    expect(len['morning-wakeup']).toBe(330)
    expect(len['night-restorative']).toBe(540)
    ALL_VOICE_SESSIONS.forEach((s) => expect(s.steps.reduce((a, x) => a + x.sec, 0)).toBe(s.totalSec))
  })

  it('every step references a clip that exists in the script source', () => {
    const clips = source.clips as Record<string, { text: string }>
    ALL_VOICE_SESSIONS.forEach((s) => clipIdsFor(s).forEach((id) => expect(clips[id]?.text).toBeTruthy()))
  })

  it('no clip is longer than its step allows (script budget: <= 65% of the step)', () => {
    const clips = source.clips as Record<string, { text: string; maxSec: number | null }>
    ALL_VOICE_SESSIONS.forEach((s) =>
      s.steps.forEach((st) => {
        const c = clips[st.enter]
        expect(c.maxSec).not.toBeNull()
        expect(c.maxSec as number).toBeLessThanOrEqual(st.sec * 0.65 + 0.001)
      })
    )
  })

  it('uses only existing pose art or the typographic card (art null)', () => {
    ALL_VOICE_SESSIONS.forEach((s) =>
      s.steps.forEach((st) => {
        if (st.art) expect(fs.existsSync(path.join(__dirname, '../../../../assets/yoga/poses', `${st.art}.png`))).toBe(true)
      })
    )
  })

  it('free sessions are Neck Release, Between Meetings and Morning Wake-Up', () => {
    expect([...FREE_VOICE_SESSION_IDS].sort()).toEqual(['desk-between', 'desk-neck', 'morning-wakeup'])
  })

  it('a session is released only when every clip exists', () => {
    const s = ALL_VOICE_SESSIONS[0]
    expect(isVoiceSessionReady(s, {})).toBe(false)
    const all = Object.fromEntries(clipIdsFor(s).map((id) => [id, 1]))
    expect(isVoiceSessionReady(s, all)).toBe(true)
  })

  it('formats lengths', () => {
    expect(formatSessionLength(120)).toBe('2 min')
    expect(formatSessionLength(90)).toBe('1½ min')
    expect(formatSessionLength(330)).toBe('5½ min')
  })

  it('has no medical-claim words in any spoken text', () => {
    const bad = /\b(cure|treat|heal|relieve|therapy|diagnos|reimburs|bank)\w*/i
    Object.values(source.clips as Record<string, { text: string }>).forEach((c) => expect(c.text).not.toMatch(bad))
  })
})

describe('time-matched pick', () => {
  const at = (iso: string) => new Date(iso) // local time of the test machine; use explicit local constructor below
  const d = (y: number, mo: number, day: number, h: number, mi = 0) => new Date(y, mo - 1, day, h, mi)
  const all = ALL_VOICE_SESSIONS.map((s) => s.id)
  const pick = (dt: Date, done: string[] = []) => pickMove(dt, DEFAULT_WORK_HOURS, all, done)

  it('mornings (Thursday 07:00) start with Morning Wake-Up', () => {
    expect(pick(d(2026, 10, 15, 7)).hero.id).toBe('morning-wakeup')
  })
  it('working hours get a desk session, never a mat session', () => {
    for (const h of [10, 11, 13, 15, 16, 17]) {
      expect(pick(d(2026, 10, 15, h)).hero.family).toBe('desk')
    }
    expect(pick(d(2026, 10, 15, 13)).hero.id).toBe('desk-afterlunch')
    expect(pick(d(2026, 10, 15, 18)).hero.id).toBe('desk-endofday')
  })
  it('evenings and nights are full sessions; Night not before 20:30', () => {
    expect(pick(d(2026, 10, 15, 19, 30)).hero.id).toBe('evening-winddown')
    expect(pick(d(2026, 10, 15, 21, 45)).hero.id).toBe('night-restorative')
    expect(pick(d(2026, 10, 15, 20, 0)).hero.id).toBe('evening-winddown')
  })
  it('weekends use full sessions during the day', () => {
    expect(pick(d(2026, 10, 17, 11)).hero.family).not.toBe('desk')
  })
  it('moves on to a different session once the hero was done today', () => {
    const first = pick(d(2026, 10, 15, 10)).hero.id
    expect(pick(d(2026, 10, 15, 10), [first]).hero.id).not.toBe(first)
  })
  it('respects adjusted working hours', () => {
    const wh = { startMin: 8 * 60, endMin: 16 * 60, days: [1, 2, 3, 4, 5] }
    expect(pickMove(d(2026, 10, 15, 17), wh, all, []).hero.family).not.toBe('desk')
    expect(at).toBeDefined()
  })
})
