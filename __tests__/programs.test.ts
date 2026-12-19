import {
  PROGRAMS,
  PROGRAM_BY_ID,
  completeClipId,
  introClipId,
  programReady,
  FIRST_PROGRAM_ID,
} from '../moment/content/programs'
import { RESET_BY_ID } from '../moment/content/resets'
import { completeDay, enroll, programStatus } from '../moment/logic/programs'
import { PROGRAM_CLIPS } from '../moment/content/tracks.generated'

const d = (day: number, h = 9) => new Date(2026, 9, day, h, 0)
const wsr = PROGRAM_BY_ID['work-stress-reset-7d']

describe('program data', () => {
  it('WSR is 7 days, every core is a live reset, ready to play', () => {
    expect(wsr.days.map((x) => x.n)).toEqual([1, 2, 3, 4, 5, 6, 7])
    for (const day of wsr.days) {
      expect(RESET_BY_ID[day.core]).toBeDefined()
      expect(day.action.length).toBeGreaterThan(10)
      expect(day.intro.length).toBeGreaterThan(20)
    }
    expect(programReady(wsr)).toBe(true)
    expect(FIRST_PROGRAM_ID).toBe(wsr.id)
  })
  it('programs whose cores are not live yet, or not released, are not ready', () => {
    expect(programReady(PROGRAM_BY_ID['calm-before-meetings-5d'])).toBe(true)
    expect(programReady(PROGRAM_BY_ID['switch-off-after-work-5d'])).toBe(true)
    expect(programReady(PROGRAM_BY_ID['confidence-at-work-7d'])).toBe(true)
    expect(programReady({ ...PROGRAM_BY_ID['calm-before-meetings-5d'], released: false })).toBe(
      false
    )
    expect(programReady({ ...wsr, days: [{ ...wsr.days[0], core: 'not-a-track' }] })).toBe(false)
  })
  it('clip ids follow program-<code>-day<N>-intro', () => {
    expect(introClipId(wsr, 3)).toBe('program-wsr-day3-intro')
    expect(completeClipId(wsr)).toBe('program-wsr-complete')
    // Batch 2: all seven WSR intros + the completion clip are built (type=program_intro).
    for (let n = 1; n <= 7; n++) {
      expect(PROGRAM_CLIPS[introClipId(wsr, n)]?.duration_sec).toBeGreaterThan(10)
    }
    expect(PROGRAM_CLIPS[completeClipId(wsr)]).toBeDefined()
    // Programs without audio yet simply have no entry (text intro is used).
    const cbm = PROGRAM_BY_ID['calm-before-meetings-5d']
    for (const d of cbm.days) expect(PROGRAM_CLIPS[introClipId(cbm, d.n)]).toBeDefined()
    expect(PROGRAM_CLIPS[completeClipId(cbm)]).toBeDefined()
    // Every released program except the text-only Focus and Start ships a voiced intro for each day + a completion clip.
    for (const p of PROGRAMS.filter(
      (x) => programReady(x) && x.id !== 'focus-and-start-5d' && x.id !== 'first-week-7d'
    )) {
      for (const day of p.days) {
        expect(PROGRAM_CLIPS[introClipId(p, day.n)]?.duration_sec).toBeGreaterThan(10)
      }
      expect(PROGRAM_CLIPS[completeClipId(p)]).toBeDefined()
    }
    expect(PROGRAM_CLIPS['program-soa-day5-intro']).toBeDefined()
    expect(PROGRAM_CLIPS['program-caw-day7-intro']).toBeDefined()
  })
  it('a day fits ~2 min: intro text ≤ 45 words, core ≤ 90 s', () => {
    for (const p of PROGRAMS.filter((x) => programReady(x))) {
      for (const day of p.days) {
        expect(day.intro.split(/\s+/).length).toBeLessThanOrEqual(45)
        expect(RESET_BY_ID[day.core].duration_sec).toBeLessThanOrEqual(90)
      }
    }
  })
  it('on-screen intro carries the spoken script, not a stub', () => {
    for (const p of PROGRAMS.filter((x) => programReady(x))) {
      for (const day of p.days) {
        expect(day.intro.split(/\s+/).length).toBeGreaterThanOrEqual(20)
      }
    }
  })
  it('Focus and Start is built from existing resets', () => {
    const f = PROGRAM_BY_ID['focus-and-start-5d']
    expect(f.days.map((d: { core: string }) => d.core)).toEqual([
      'when-you-cant-start',
      'too-many-tabs-open',
      'when-you-cant-focus',
      'pick-the-one-thing',
      'when-everything-feels-urgent',
    ])
    expect(programReady(f)).toBe(true)
  })
  it('never mentions money words', () => {
    expect(JSON.stringify(PROGRAMS)).not.toMatch(/reimburs|bank/i)
  })
})

describe('program unlocks', () => {
  it('not enrolled → day 1 open', () => {
    const st = programStatus(wsr, undefined, d(12))
    expect(st).toMatchObject({ enrolled: false, current: 1, openNow: true, doneCount: 0, total: 7 })
  })
  it('one day per calendar day; next day opens the next calendar day', () => {
    let e = enroll(wsr, d(12))
    e = completeDay(wsr, e, 1, d(12, 9), 'better')
    let st = programStatus(wsr, e, d(12, 22))
    expect(st).toMatchObject({
      current: 2,
      openNow: false,
      closedReason: 'tomorrow',
      doneToday: true,
      doneCount: 1,
    })
    // trying to do day 2 the same day is ignored
    expect(completeDay(wsr, e, 2, d(12, 23))).toBe(e)
    st = programStatus(wsr, e, d(13, 0))
    expect(st).toMatchObject({ current: 2, openNow: true, doneToday: false })
    expect(st.states.slice(0, 3)).toEqual(['done', 'open', 'locked'])
  })
  it('gaps are fine: after a few days off, the next day is simply open', () => {
    let e = completeDay(wsr, enroll(wsr, d(1)), 1, d(1))
    e = completeDay(wsr, e, 2, d(9))
    expect(programStatus(wsr, e, d(20)).current).toBe(3)
    expect(programStatus(wsr, e, d(20)).openNow).toBe(true)
  })
  it('no skipping ahead', () => {
    const e = enroll(wsr, d(1))
    expect(completeDay(wsr, e, 3, d(1))).toBe(e)
  })
  it('outcome can be attached to the day just finished', () => {
    let e = completeDay(wsr, enroll(wsr, d(1)), 1, d(1, 9))
    e = completeDay(wsr, e, 1, d(1, 9), 'same')
    expect(e.days[1].outcome).toBe('same')
  })
  it('7 days → complete', () => {
    let e = enroll(wsr, d(1))
    for (let n = 1; n <= 7; n++) {
      e = completeDay(wsr, e, n, d(n))
    }
    const st = programStatus(wsr, e, d(8))
    expect(st.complete).toBe(true)
    expect(st.current).toBeNull()
    expect(e.completedAt).toBeDefined()
  })
  it('evening programs open from unlockHour', () => {
    const soa = PROGRAM_BY_ID['switch-off-after-work-5d']
    expect(programStatus(soa, undefined, d(12, 16)).openNow).toBe(false)
    expect(programStatus(soa, undefined, d(12, 17)).openNow).toBe(true)
  })
})

describe('program store', () => {
  it('persists start + day done', async () => {
    const store = require('../moment/state/programStore')
    store.__resetProgramMem()
    let s = await store.startProgram(wsr.id, d(12))
    expect(s.active).toBe(wsr.id)
    s = await store.finishProgramDay(wsr.id, 1, 'better', d(12))
    expect(s.enrollments[wsr.id].days[1].outcome).toBe('better')
    store.__resetProgramMem()
    const again = await store.loadPrograms()
    expect(again.enrollments[wsr.id].days[1]).toBeDefined()
  })
})

describe('membership course copy', () => {
  const { coursesPhrase, coursesShort, releasedPrograms } = require('../moment/content/programs')
  it('derives from released programs', () => {
    const rel = releasedPrograms()
    expect(rel.map((p: { id: string }) => p.id)).toEqual([
      'work-stress-reset-7d',
      'calm-before-meetings-5d',
      'switch-off-after-work-5d',
      'confidence-at-work-7d',
      'focus-and-start-5d',
      'first-week-7d',
    ])
    expect(coursesPhrase()).toBe('short courses like the 7-Day Work Stress Reset')
    expect(coursesShort()).toBe('6 short courses')
    expect(coursesPhrase(rel.slice(0, 1))).toBe('the 7-Day Work Stress Reset')
    expect(coursesShort(rel.slice(0, 1))).toBe('the 7-day course')
  })
  it('no stale "the 7-day course" in membership copy', () => {
    const { ProductCopy } = require('../constants/ProductCopy')
    const s = JSON.stringify(ProductCopy)
    expect(s).not.toMatch(/the 7-day course/)
    expect(s).toMatch(/Courses for stress, confidence and switching off/)
  })
})
