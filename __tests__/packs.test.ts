import { PACKS, livePacks, packIsLive, packTracks } from '../moment/content/packs'
import { RESET_BY_ID, type ResetTrack } from '../moment/content/resets'
import fs from 'fs'
import path from 'path'

const csv = fs.readFileSync(path.join(__dirname, '../docs/track-intake-template.csv'), 'utf8')
const draftIds = csv
  .split('\n')
  .filter((l) => /,draft,/.test(l))
  .map((l) => l.split(',')[0])

describe('packs and batch-4 gating (11 of 12 voiced 2026-10-29)', () => {
  it('all unvoiced batch-4 scripts are drafts and not in the app', () => {
    expect(draftIds.length).toBeGreaterThanOrEqual(1)
    for (const id of draftIds) {
      expect(RESET_BY_ID[id]).toBeUndefined()
    }
  })
  it('a pack stays hidden until every core reset is live', () => {
    expect(
      livePacks()
        .map((p) => p.id)
        .sort()
    ).toEqual(['desk-breaks', 'manager-moments', 'sleep-wind-down'])
    const fake = (id: string) => ({ id } as ResetTrack)
    const all: Record<string, ResetTrack> = {}
    for (const p of PACKS) for (const id of p.order) all[id] = fake(id)
    for (const p of PACKS) expect(packIsLive(p, all)).toBe(true)
    delete all['desk-eye-break']
    expect(packIsLive(PACKS.find((p) => p.id === 'desk-breaks')!, all)).toBe(false)
  })
  it('pack members that are not live are skipped, existing ones keep order', () => {
    const p = PACKS.find((x) => x.id === 'appraisal-deadline')!
    const ids = packTracks(p).map((t) => t.id)
    expect(ids).toEqual([
      'before-you-share-your-self-review',
      'before-your-one-on-one',
      'after-a-tough-appraisal',
      'when-you-feel-criticised',
      'when-everything-feels-urgent',
      'too-much-to-do',
      'pick-the-one-thing',
      'the-night-before-a-deadline',
    ])
  })
  it('every supporting id in a pack is a real reset or a batch-4 draft', () => {
    for (const p of PACKS) {
      for (const id of p.order) {
        expect(!!RESET_BY_ID[id] || draftIds.includes(id)).toBe(true)
      }
    }
  })
})
