import source from '../yoga-voice-source.json'
import {
  ALL_VOICE_SESSIONS,
  VOICE_SESSIONS,
  clipIdsFor,
  formatSessionLength,
  isVoiceSessionOffered,
  isVoiceSessionReady,
  FREE_VOICE_SESSION_IDS,
} from '../voiceSessions'
import { DESK_ATTENTION, DESK_SESSION_COURSE_IDS, sessionIdForOneTap } from '../deskPractice'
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
    ALL_VOICE_SESSIONS.forEach((s) =>
      expect(s.steps.reduce((a, x) => a + x.sec, 0)).toBe(s.totalSec)
    )
  })

  it('every step references a clip that exists in the script source', () => {
    const clips = source.clips as Record<string, { text: string }>
    ALL_VOICE_SESSIONS.forEach((s) =>
      clipIdsFor(s).forEach((id) => expect(clips[id]?.text).toBeTruthy())
    )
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
        if (st.art)
          expect(
            fs.existsSync(path.join(__dirname, '../../../../assets/yoga/poses', `${st.art}.png`))
          ).toBe(true)
      })
    )
  })

  it('free sessions are the desk set plus Morning Wake-Up', () => {
    expect([...FREE_VOICE_SESSION_IDS].sort()).toEqual(
      [...DESK_SESSION_COURSE_IDS, 'morning-wakeup'].sort()
    )
    expect(FREE_VOICE_SESSION_IDS).not.toContain('desk-stand')
    expect(FREE_VOICE_SESSION_IDS).not.toContain('morning-flow')
  })

  it('offers every desk session with on-screen cues before clips exist', () => {
    const desk = ALL_VOICE_SESSIONS.filter((s) => s.family === 'desk')
    const offered = desk.filter((s) => isVoiceSessionOffered(s, {}))
    expect(offered.map((s) => s.id).sort()).toEqual(
      ['desk-eyes', 'desk-hips', 'desk-neck', 'desk-shoulders', 'desk-spine', 'desk-wrists'].sort()
    )
    offered.forEach((s) => {
      expect(s.totalSec).toBeGreaterThanOrEqual(90)
      expect(s.totalSec).toBeLessThanOrEqual(180)
      expect(s.place.toLowerCase()).not.toMatch(/mat|corpse/)
      s.steps.forEach((st) => {
        expect(st.art).toBeNull()
        expect(st.stretchStill).toBeTruthy()
        expect(
          fs.existsSync(
            path.join(__dirname, '../../../../assets/yoga/poses', `${st.stretchStill}.png`)
          )
        ).toBe(false)
        expect(
          fs.existsSync(
            path.join(
              __dirname,
              '../../../../assets/images/stretch',
              `stretch-${st.stretchStill}.jpg`
            )
          )
        ).toBe(true)
      })
    })
    expect(VOICE_SESSIONS.filter((s) => s.id.startsWith('stretch-'))).toHaveLength(3)
  })

  it('hides mat flagships from the stretch hub', () => {
    for (const id of ['morning-wakeup', 'morning-flow', 'evening-winddown', 'night-restorative']) {
      const session = ALL_VOICE_SESSIONS.find((s) => s.id === id)
      expect(session).toBeTruthy()
      expect(isVoiceSessionOffered(session!, {})).toBe(false)
      expect(VOICE_SESSIONS.map((s) => s.id)).not.toContain(id)
    }
  })

  it('attention chips start desk sessions', () => {
    expect(DESK_ATTENTION.map((c) => c.id)).toEqual([
      'neck',
      'shoulders',
      'wrists',
      'eyes',
      'back',
      'hips',
    ])
    DESK_ATTENTION.forEach((c) => expect(DESK_SESSION_COURSE_IDS).toContain(c.sessionId))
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
    Object.values(source.clips as Record<string, { text: string }>).forEach((c) =>
      expect(c.text).not.toMatch(bad)
    )
  })
})

describe('time-matched pick', () => {
  const at = (iso: string) => new Date(iso) // local time of the test machine; use explicit local constructor below
  const d = (y: number, mo: number, day: number, h: number, mi = 0) =>
    new Date(y, mo - 1, day, h, mi)
  const all = VOICE_SESSIONS.map((s) => s.id)
  const pick = (dt: Date, done: string[] = []) => pickMove(dt, DEFAULT_WORK_HOURS, all, done)

  it('mornings (Thursday 07:00) start with a standing stretch', () => {
    expect(pick(d(2026, 10, 15, 7)).hero.id).toBe('stretch-morning')
    expect(pick(d(2026, 10, 15, 7)).hero.totalSec).toBeGreaterThan(180)
  })
  it('working hours get a desk session, never a mat session', () => {
    for (const h of [10, 11, 13, 15, 16, 17]) {
      expect(pick(d(2026, 10, 15, h)).hero.family).toBe('desk')
    }
    expect(pick(d(2026, 10, 15, 13)).hero.id).toBe('stretch-lunch')
    expect(pick(d(2026, 10, 15, 18)).hero.id).toBe('stretch-endday')
  })
  it('evenings and nights stay desk stretches', () => {
    expect(pick(d(2026, 10, 15, 19, 30)).hero.id).toBe('stretch-endday')
    expect(pick(d(2026, 10, 15, 21, 45)).hero.id).toBe('stretch-endday')
    expect(pick(d(2026, 10, 15, 20, 0)).hero.id).toBe('stretch-endday')
  })
  it('weekends stay desk stretches', () => {
    expect(pick(d(2026, 10, 17, 11)).hero.family).toBe('desk')
  })
  it('moves on to a different session once the hero was done today', () => {
    const first = pick(d(2026, 10, 15, 10)).hero.id
    expect(pick(d(2026, 10, 15, 10), [first]).hero.id).not.toBe(first)
  })
  it('respects adjusted working hours', () => {
    const wh = { startMin: 8 * 60, endMin: 16 * 60, days: [1, 2, 3, 4, 5] }
    expect(pickMove(d(2026, 10, 15, 17), wh, all, []).hero.id).toBe('stretch-endday')
    expect(at).toBeDefined()
  })
  it('uses a desk session outside work hours when flagships are not offered', () => {
    const desk = ALL_VOICE_SESSIONS.filter((s) => s.family === 'desk').map((s) => s.id)
    expect(pickMove(d(2026, 10, 15, 7), DEFAULT_WORK_HOURS, desk, []).hero.family).toBe('desk')
    expect(pickMove(d(2026, 10, 15, 19, 30), DEFAULT_WORK_HOURS, desk, []).hero.family).toBe('desk')
    expect(pickMove(d(2026, 10, 15, 22), DEFAULT_WORK_HOURS, desk, []).hero.family).toBe('desk')
    expect(pickMove(d(2026, 10, 17, 11), DEFAULT_WORK_HOURS, desk, []).hero.family).toBe('desk')
  })
  it('one tap starts the evening desk stretch', () => {
    const evening = pickMove(d(2026, 10, 15, 19, 30), DEFAULT_WORK_HOURS, all, [])
    expect(evening.hero.id).toBe('stretch-endday')
    expect(sessionIdForOneTap(evening, () => true)).toBe('stretch-endday')
  })
})
