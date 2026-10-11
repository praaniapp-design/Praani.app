import { getTechniqueById } from '../data/breathingTechniques'
import { getYogaCourseById } from '../data/yoga-data'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { HOME_MOOD_PILLS } from '../utils/homeMoodPills'
import type { HomeMoodPillId } from '../utils/homeMoodPills'
import {
  ALL_REC_PRESETS,
  MOOD_PILL_POOLS,
  allMoodPillPresets,
  pickRotating,
  recommendFromCheckin,
  recommendFromMoodPill,
  recommendationFingerprint,
  timeBlockForHour,
} from '../utils/wellnessRecommender'

function dayOffset(base: Date, days: number): Date {
  const d = new Date(base.getTime())
  d.setUTCDate(d.getUTCDate() + days)
  return d
}

describe('pickRotating', () => {
  it('returns the only item for a single-element pool', () => {
    expect(pickRotating(['a'], new Date(), 'seed')).toBe('a')
  })

  it('is stable for the same date and seed', () => {
    const date = new Date('2026-08-10T12:00:00Z')
    const a = pickRotating(['x', 'y', 'z'], date, 'focus:am')
    const b = pickRotating(['x', 'y', 'z'], date, 'focus:am')
    expect(a).toBe(b)
  })

  it('cycles through all siblings without immediate repeat', () => {
    const pool = ['a', 'b', 'c'] as const
    const base = new Date('2026-01-01T12:00:00Z')
    const seen: string[] = []
    for (let i = 0; i < pool.length; i++) {
      seen.push(pickRotating(pool, dayOffset(base, i), 'cycle-test'))
    }
    expect(new Set(seen).size).toBe(pool.length)
    for (let i = 1; i < seen.length; i++) {
      expect(seen[i]).not.toBe(seen[i - 1])
    }
  })
})

describe('recommendFromMoodPill', () => {
  const date = new Date('2026-08-10T15:00:00Z')
  const hour = 15

  it('is stable for the same pill, day, and time block', () => {
    const a = recommendFromMoodPill('tired', hour, date)
    const b = recommendFromMoodPill('tired', hour, date)
    expect(recommendationFingerprint(a)).toBe(recommendationFingerprint(b))
  })

  it('never suggests the same session for Low energy and Winding down', () => {
    const tired = recommendFromMoodPill('tired', hour, date)
    const sleepy = recommendFromMoodPill('sleepy', hour, date)
    expect(recommendationFingerprint(tired)).not.toBe(recommendationFingerprint(sleepy))
  })

  it('yields five distinct fingerprints across all pills on the same day/hour', () => {
    const fps = HOME_MOOD_PILLS.map((p) =>
      recommendationFingerprint(recommendFromMoodPill(p.id, hour, date))
    )
    expect(new Set(fps).size).toBe(HOME_MOOD_PILLS.length)
  })

  it('rotates across consecutive days for the same pill', () => {
    const base = new Date('2026-03-01T08:00:00Z')
    const poolLen = MOOD_PILL_POOLS.tired.length
    const titles: string[] = []
    for (let i = 0; i < poolLen; i++) {
      titles.push(recommendFromMoodPill('tired', 8, dayOffset(base, i)).title)
    }
    expect(new Set(titles).size).toBe(poolLen)
    for (let i = 1; i < titles.length; i++) {
      expect(titles[i]).not.toBe(titles[i - 1])
    }
  })

  it('changes across time blocks on the same day for the same pill', () => {
    const day = new Date('2026-08-10T00:00:00Z')
    const am = recommendationFingerprint(recommendFromMoodPill('calm', 9, day))
    const pm = recommendationFingerprint(recommendFromMoodPill('calm', 14, day))
    const eve = recommendationFingerprint(recommendFromMoodPill('calm', 20, day))
    // At least two distinct across the three blocks (seed offsets differ)
    expect(new Set([am, pm, eve]).size).toBeGreaterThanOrEqual(2)
  })

  it('each pill pool mixes breathe, yoga, and meditate', () => {
    for (const pill of Object.keys(MOOD_PILL_POOLS) as HomeMoodPillId[]) {
      const routes = new Set(MOOD_PILL_POOLS[pill].map((r) => r.route))
      expect(routes.has('BreathingSession')).toBe(true)
      expect(routes.has('GuidedSession')).toBe(true)
      expect(routes.has('MomentHome')).toBe(true) // guided voice reset
    }
  })

  it('pill pools are fully disjoint by fingerprint', () => {
    const seen = new Map<string, HomeMoodPillId>()
    for (const pill of Object.keys(MOOD_PILL_POOLS) as HomeMoodPillId[]) {
      for (const rec of MOOD_PILL_POOLS[pill]) {
        const fp = recommendationFingerprint(rec)
        const owner = seen.get(fp)
        expect(owner).toBeUndefined()
        seen.set(fp, pill)
      }
    }
  })
})

describe('recommendFromCheckin', () => {
  it('is stable for the same inputs and date', () => {
    const date = new Date('2026-08-10T15:00:00Z')
    const a = recommendFromCheckin('focus', 4, 15, date)
    const b = recommendFromCheckin('focus', 4, 15, date)
    expect(a).toEqual(b)
  })

  it('rotates across consecutive days for the same mood bucket', () => {
    const base = new Date('2026-03-01T08:00:00Z')
    const titles: string[] = []
    for (let i = 0; i < 3; i++) {
      titles.push(recommendFromCheckin('energy', 3, 8, dayOffset(base, i)).title)
    }
    expect(new Set(titles).size).toBe(3)
    for (let i = 1; i < titles.length; i++) {
      expect(titles[i]).not.toBe(titles[i - 1])
    }
  })

  it('uses acute-stress pool when stress is very high', () => {
    const date = new Date('2026-08-10T12:00:00Z')
    const rec = recommendFromCheckin('energy', 9, 10, date)
    expect(['BreathingSession', 'GuidedSession', 'MomentHome']).toContain(rec.route)
  })
})

describe('recommendation preset ids', () => {
  it('every BreathingSession techniqueId exists in breathingTechniques', () => {
    const all = [...ALL_REC_PRESETS, ...allMoodPillPresets()]
    for (const rec of all) {
      if (rec.route !== 'BreathingSession') {
        continue
      }
      const params = rec.params as { techniqueId?: string } | undefined
      expect(params?.techniqueId).toBeTruthy()
      expect(getTechniqueById(params!.techniqueId!)).toBeTruthy()
    }
  })

  it('every GuidedSession courseId exists in yoga catalog', () => {
    const all = [...ALL_REC_PRESETS, ...allMoodPillPresets()]
    for (const rec of all) {
      if (rec.route !== 'GuidedSession') {
        continue
      }
      const params = rec.params as { courseId?: string } | undefined
      expect(params?.courseId).toBeTruthy()
      expect(getYogaCourseById(params!.courseId!)).toBeTruthy()
    }
  })

  it('every reset recommendation opens a real Praani reset (no Medito)', () => {
    const catalogIds = new Set(getBundledEssentialsCatalog().sessions.map((s) => s.id))
    for (const rec of allMoodPillPresets()) {
      expect(rec.route).not.toMatch(/Medito/)
      if (rec.route !== 'MomentHome') {
        continue
      }
      const params = rec.params as { trackId?: string } | undefined
      expect(params?.trackId).toBeTruthy()
      expect(catalogIds.has(params!.trackId!)).toBe(true)
    }
  })
})

describe('timeBlockForHour', () => {
  it('maps hours into am/pm/eve', () => {
    expect(timeBlockForHour(8)).toBe('am')
    expect(timeBlockForHour(14)).toBe('pm')
    expect(timeBlockForHour(20)).toBe('eve')
    expect(timeBlockForHour(2)).toBe('eve')
  })
})
