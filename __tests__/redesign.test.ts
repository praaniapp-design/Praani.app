import fs from 'fs'
import path from 'path'
/** Guards for the redesign: reads, pose flows, stated counts and the Explore tab. */
import { getPoseBySlug } from '../data/yoga-data'
import { flowMinutes, POSE_FLOW_BY_ID, POSE_FLOWS } from '../data/yoga/poseFlows'
import { libraryFacts } from '../content/libraryFacts'
import { MEMBERSHIP_FAQ, MEMBERSHIP_STEPS } from '../content/membershipFaq'
import { READ_BY_ID, readMinutes, READS } from '../content/reads'
import { RESETS } from '../moment/content/resets'

const BANNED = /reimburs|financial year|employer benefit|\bcure[sd]?\b|clinically proven|guarantee/i

describe('reads', () => {
  it('have unique ids, text and an https source whenever research is cited', () => {
    expect(new Set(READS.map((r) => r.id)).size).toBe(READS.length)
    for (const r of READS) {
      expect(READ_BY_ID[r.id]).toBe(r)
      expect(readMinutes(r)).toBeGreaterThan(0)
      const text = JSON.stringify(r)
      expect(text).not.toMatch(BANNED)
      for (const u of text.match(/https?:\/\/[^"]+/g) ?? []) {
        expect(u).toMatch(/^https:/)
      }
      if (/research says/i.test(text)) {
        expect(text).toMatch(/https:\/\//)
      }
    }
  })
})

describe('pose flows', () => {
  it('use real beginner poses, hold for a sensible time and leave one free', () => {
    for (const f of POSE_FLOWS) {
      expect(POSE_FLOW_BY_ID[f.id]).toBe(f)
      expect(flowMinutes(f)).toBeGreaterThanOrEqual(3)
      for (const p of f.poses) {
        const pose = getPoseBySlug(p.pose_slug)
        expect([p.pose_slug, pose?.difficulty_level]).toEqual([p.pose_slug, 'Beginner'])
        expect(p.duration_seconds).toBeGreaterThanOrEqual(20)
      }
    }
    expect(POSE_FLOWS.filter((f) => f.free)).toHaveLength(1)
  })
})

describe('what we state', () => {
  it('counts come from the catalogue', () => {
    const f = libraryFacts()
    expect(f.resets).toBe(RESETS.length)
    expect(f.reads).toBe(READS.length)
    expect(f.flows).toBe(POSE_FLOWS.length)
    expect(Object.values(f).every((n) => n > 0)).toBe(true)
  })
  it('membership answers stay plain and free of claims', () => {
    expect(JSON.stringify([MEMBERSHIP_FAQ, MEMBERSHIP_STEPS])).not.toMatch(BANNED)
  })
})

it('Explore, reads and flows have links', () => {
  const c = fs.readFileSync(path.join(__dirname, '../navigation/LinkingConfiguration.ts'), 'utf8')
  for (const p of ["'explore'", "'reads'", 'reads/:readId', 'yoga/flow/:flowId', "'sound'"]) {
    expect(c).toContain(p)
  }
})
