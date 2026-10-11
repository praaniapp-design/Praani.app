import fs from 'fs'
import path from 'path'
import { RESETS, INTENT_CHIPS, QUICK_RESET_ID, type ResetTrack } from '../moment/content/resets'
import {
  availableChips,
  nextRelated,
  pickReset,
  timeBlockFor,
  trackForIntent,
} from '../moment/logic/routeReset'

const at = (h: number, m = 0) => new Date(2026, 9, 7, h, m, 0)
const titles = (ts: ResetTrack[]) => ts.map((t) => t.title)

describe('manifest', () => {
  const json = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../assets/audio/resets/manifest.json'), 'utf8')
  ) as { id: string; title: string; file: string }[]
  it('titles + files match manifest.json exactly and files exist', () => {
    for (const t of RESETS) {
      const j = json.find((x) => x.id === t.id)
      expect(j).toBeDefined()
      expect(t.title).toBe(j!.title)
      expect(t.file).toBe(j!.file)
      expect(fs.existsSync(path.join(__dirname, '../assets/audio/resets', t.file))).toBe(true)
    }
    expect(RESETS.length).toBe(json.length)
  })
  it('ids unique, related ids exist', () => {
    const ids = new Set(RESETS.map((r) => r.id))
    expect(ids.size).toBe(RESETS.length)
    RESETS.forEach((r) => r.related.forEach((x) => expect(ids.has(x)).toBe(true)))
  })
})

describe('time boundaries', () => {
  it.each([
    [4, 59, 'night'],
    [5, 0, 'morning'],
    [10, 59, 'morning'],
    [11, 0, 'midday'],
    [13, 59, 'midday'],
    [14, 0, 'afternoon'],
    [16, 59, 'afternoon'],
    [17, 0, 'evening'],
    [20, 59, 'evening'],
    [21, 0, 'night'],
    [0, 0, 'night'],
  ])('%i:%i → %s', (h, m, b) => expect(timeBlockFor(at(h, m))).toBe(b))

  it.each([
    [7, 'Start Your Day With Clarity', ["When You Can't Start", 'Too Much to Do']],
    [12, 'Midday Reset Without Losing Momentum', ['Too Much to Do', 'Before an Important Meeting']],
    [15, 'When the Day Feels Heavy', ['When You Feel Drained', "When You Can't Start"]],
    [
      18,
      'End of the Day, Leave Work Where It Is',
      ['After a Difficult Interaction', 'Saying No Clearly'],
    ],
    [23, 'The Day Is Over', ["When You're Worried About a Mistake", 'Before Sleep, Park Tomorrow']],
    [3, 'The Day Is Over', ["When You're Worried About a Mistake", 'Before Sleep, Park Tomorrow']],
  ])('%i:00 hero + alts', (h, hero, alts) => {
    const p = pickReset(at(h as number))
    expect(p.hero.title).toBe(hero)
    expect(titles(p.alts)).toEqual(alts)
    expect(p.quick.id).toBe(QUICK_RESET_ID)
    expect(p.promoted).toBe(false)
  })
})

describe('anti-repeat', () => {
  it('promotes next alt when hero done today', () => {
    const p = pickReset(at(7), new Set(['start-your-day-with-clarity']))
    expect(p.hero.title).toBe("When You Can't Start")
    expect(titles(p.alts)).toEqual(['Too Much to Do', 'Before the Inbox Opens'])
    expect(p.promoted).toBe(true)
  })
  it('max 2 alts, all done keeps order', () => {
    const p = pickReset(
      at(7),
      new Set(['start-your-day-with-clarity', 'when-you-cant-start', 'too-much-to-do', 'before-the-inbox-opens'])
    )
    expect(p.hero.title).toBe('Start Your Day With Clarity')
    expect(p.alts.length).toBeLessThanOrEqual(2)
  })
})

describe('chips', () => {
  it.each([
    ['too_much', 12, 'Too Much to Do'],
    ['big_meeting', 12, 'Before an Important Meeting'],
    ['someone_upset', 12, 'When Someone Upset You'],
    ['criticised', 12, 'When You Feel Criticised'],
    ['cant_focus', 12, "When You Can't Focus"],
    ['self_doubt', 12, 'When You Doubt Yourself'],
    ['setback', 12, 'After a Setback'],
    ['waiting', 12, "When You're Waiting for an Answer"],
    ['decision', 12, 'When You Need to Make a Difficult Decision'],
    ['urgent', 12, 'When Everything Feels Urgent'],
    ['hard_conversation', 12, 'Before a Difficult Conversation'],
    ['about_to_reply', 12, 'Before You Reply'],
    ['worried_mistake', 12, "When You're Worried About a Mistake"],
    ['cant_start', 12, "When You Can't Start"],
    ['drained', 12, 'When You Feel Drained'],
    ['say_no', 12, 'Saying No Clearly'],
    ['cant_switch_off', 20, 'End of the Day, Leave Work Where It Is'],
    ['cant_switch_off', 21, 'The Day Is Over'],
    ['cant_switch_off', 2, 'The Day Is Over'],
  ])('%s at %i → %s', (id, h, title) => {
    expect(trackForIntent(id as never, at(h as number))?.title).toBe(title)
  })
  it('all chips available in the evening; time-locked-only chips hide outside their window', () => {
    expect(availableChips(at(19)).length).toBe(INTENT_CHIPS.length)
    // "Can't switch off" only maps to End of the Day / The Day Is Over, so it hides at noon.
    expect(availableChips(at(12)).map((c) => c.id)).not.toContain('cant_switch_off')
    expect(availableChips(at(12)).length).toBe(INTENT_CHIPS.length - 1)
    const without = RESETS.filter((r) => r.id !== 'saying-no-clearly')
    expect(availableChips(at(12), without).map((c) => c.id)).not.toContain('say_no')
  })
  it('chips are ordered contextually per time block', () => {
    expect(availableChips(at(15))[0].id).toBe('drained')
    expect(availableChips(at(22))[0].id).toBe('cant_switch_off')
    expect(availableChips(at(12))[0].id).toBe('urgent')
    expect(INTENT_CHIPS.length).toBe(17)
  })
  it('afternoon: drained still reachable as related of heavy', () => {
    expect(nextRelated('when-the-day-feels-heavy').id).toBe('when-you-feel-drained')
    expect(nextRelated('when-someone-upset-you').id).toBe('after-a-difficult-interaction')
  })
  it('every chip has a reply line', () =>
    INTENT_CHIPS.forEach((c) => expect(c.reply.length).toBeGreaterThan(10)))
})

describe('related', () => {
  it('skips done-today and falls back to quick', () => {
    expect(nextRelated('too-much-to-do').id).toBe('when-you-cant-start')
    expect(nextRelated('too-much-to-do', new Set(['when-you-cant-start'])).id).toBe(QUICK_RESET_ID)
    expect(nextRelated(QUICK_RESET_ID).id).toBe(QUICK_RESET_ID)
  })
})

import { fmtDuration } from '../moment/utils/duration'
describe('fmtDuration', () => {
  it.each([
    [59.8, '1:00'],
    [60, '1:00'],
    [59.4, '0:59'],
    [74.2, '1:14'],
    [89.7, '1:30'],
    [0, '0:00'],
  ])('%f → %s', (s, o) => expect(fmtDuration(s as number)).toBe(o))
})
