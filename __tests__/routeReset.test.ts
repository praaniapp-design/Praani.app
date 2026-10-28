import fs from 'fs'
import path from 'path'
import {
  RESETS,
  INTENT_CHIPS,
  QUICK_RESET_ID,
  EXPLORE_GROUPS,
  isNew,
  RETIRED_IDS,
  type ResetTrack,
} from '../moment/content/resets'
import {
  availableChips,
  dayOfYear,
  inWindow,
  slotHeroes,
  nextRelated,
  pickReset,
  timeBlockFor,
  trackForIntent,
} from '../moment/logic/routeReset'

const at = (h: number, m = 0) => new Date(2026, 9, 7, h, m, 0)
/** Chips with at least one live, non-retired track (chips for unvoiced shelves auto-hide). */
const MAPPED = INTENT_CHIPS.filter((c) =>
  RESETS.some((t) => !RETIRED_IDS.has(t.id) && t.intents.includes(c.id))
)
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
    expect(RESETS.length).toBe(
      json.filter((j) => (j as { type?: string }).type !== 'program_intro').length
    )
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
    [7, 'Start Your Day With Clarity', ['Before the Inbox Opens', "When You Can't Start"]],
    [
      12,
      'Midday Reset Without Losing Momentum',
      ['Between Back-to-Back Meetings', 'Too Much to Do'],
    ],
    [15, 'When the Day Feels Heavy', ['Get the Afternoon Back', 'When You Feel Drained']],
    [
      18,
      'End of the Day, Leave Work Where It Is',
      ['On the Way Home', 'After a Difficult Interaction'],
    ],
    [23, 'The Day Is Over', ['Before Sleep, Park Tomorrow', "When You're Worried About a Mistake"]],
    [3, 'The Day Is Over', ['Before Sleep, Park Tomorrow', "When You're Worried About a Mistake"]],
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
    // Other slot hero is promoted first.
    expect(p.hero.title).toBe('Before the Inbox Opens')
    expect(titles(p.alts)).toEqual(["When You Can't Start", 'Too Much to Do'])
    expect(p.promoted).toBe(true)
  })
  it('max 2 alts, all done keeps order', () => {
    const p = pickReset(
      at(7),
      new Set([
        'start-your-day-with-clarity',
        'when-you-cant-start',
        'too-much-to-do',
        'before-the-inbox-opens',
      ])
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
    expect(availableChips(at(19)).length).toBe(MAPPED.length)
    // "Can't switch off" only maps to End of the Day / The Day Is Over, so it hides at noon.
    expect(availableChips(at(12)).map((c) => c.id)).not.toContain('cant_switch_off')
    expect(availableChips(at(12)).length).toBe(MAPPED.length - 1)
    const without = RESETS.filter((r) => !r.intents.includes('say_no'))
    expect(availableChips(at(12), without).map((c) => c.id)).not.toContain('say_no')
  })
  it('chips are ordered contextually per time block', () => {
    expect(availableChips(at(15))[0].id).toBe('drained')
    expect(availableChips(at(22))[0].id).toBe('cant_sleep')
    expect(availableChips(at(12))[0].id).toBe('urgent')
    expect(INTENT_CHIPS.length).toBe(23)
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
    expect(nextRelated('too-much-to-do', new Set(['when-you-cant-start'])).id).toBe(
      '60-second-reset'
    )
    expect(
      nextRelated('when-you-cant-start', new Set(['too-much-to-do', '60-second-reset'])).id
    ).toBe('too-much-to-do')
    expect(
      nextRelated(
        'when-youre-waiting-for-an-answer',
        new Set(),
        RESETS.map((r) => ({ ...r, related: [] }))
      ).id
    ).toBe(QUICK_RESET_ID)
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

// ---------- routing v2 ----------
// 2026-10-07 = day 280 (even → hero A); 2026-10-08 = day 281 (odd → hero B).
const on = (y: number, mo: number, d: number, h: number, mi = 0) => new Date(y, mo - 1, d, h, mi)

describe('v2: two heroes per slot, alternating by day of year', () => {
  it('day-of-year', () => {
    expect(dayOfYear(on(2026, 1, 1, 9))).toBe(1)
    expect(dayOfYear(on(2026, 10, 7, 9))).toBe(280)
  })
  it('slot heroes come from CSV flags', () => {
    expect(slotHeroes('morning').a.id).toBe('start-your-day-with-clarity')
    expect(slotHeroes('morning').b?.id).toBe('before-the-inbox-opens')
    expect(slotHeroes('midday').b?.id).toBe('between-back-to-back-meetings')
    expect(slotHeroes('night').b?.id).toBe('before-sleep-park-tomorrow')
    expect(slotHeroes('afternoon').b?.id).toBe('get-the-afternoon-back')
    expect(slotHeroes('evening').b?.id).toBe('on-the-way-home')
  })
  it.each([
    [7, 'Start Your Day With Clarity', 'Before the Inbox Opens'],
    [12, 'Midday Reset Without Losing Momentum', 'Between Back-to-Back Meetings'],
    [15, 'When the Day Feels Heavy', 'Get the Afternoon Back'],
    [18, 'End of the Day, Leave Work Where It Is', 'On the Way Home'],
    [23, 'The Day Is Over', 'Before Sleep, Park Tomorrow'],
  ])('%i:00 even day → %s, odd day → %s', (h, even, odd) => {
    const a = pickReset(on(2026, 10, 7, h as number)) // Wed, even
    const b = pickReset(on(2026, 10, 8, h as number)) // Thu, odd
    expect(a.hero.title).toBe(even)
    expect(b.hero.title).toBe(odd)
    expect(a.promoted).toBe(false)
    expect(b.promoted).toBe(false)
    if (even !== odd) {
      expect(a.slot).toBe('a')
      expect(b.slot).toBe('b')
      expect(titles(b.alts)[0]).toBe(even) // the other hero is alt #1
    }
  })
  it('anti-repeat: B day with B done → A promoted', () => {
    const p = pickReset(on(2026, 10, 8, 7), new Set(['before-the-inbox-opens']))
    expect(p.hero.title).toBe('Start Your Day With Clarity')
    expect(p.promoted).toBe(true)
  })
})

describe('v2: Monday Dread window (Sun 17:00 – Mon 11:00)', () => {
  // 2026-10-11 Sunday, 2026-10-12 Monday, 2026-10-13 Tuesday.
  it.each([
    [on(2026, 10, 11, 16, 59), false],
    [on(2026, 10, 11, 17, 0), true],
    [on(2026, 10, 11, 23, 30), true],
    [on(2026, 10, 12, 3, 0), true],
    [on(2026, 10, 12, 10, 59), true],
    [on(2026, 10, 12, 11, 0), false],
    [on(2026, 10, 13, 7, 0), false],
    [on(2026, 10, 10, 18, 0), false],
  ])('%s → %s', (d, open) => expect(inWindow('sun17-mon11', d as Date)).toBe(open))
  it('Monday morning: Monday Dread is the hero', () => {
    const p = pickReset(on(2026, 10, 12, 8))
    expect(p.hero.id).toBe('monday-dread')
    expect(p.slot).toBe('weekly')
    expect(p.promoted).toBe(false)
  })
  it("Monday morning, Dread done → the day's slot hero", () => {
    const p = pickReset(on(2026, 10, 12, 8), new Set(['monday-dread']))
    expect(['start-your-day-with-clarity', 'before-the-inbox-opens']).toContain(p.hero.id)
  })
  it('Sunday evening + night: offered as alt #1, hero unchanged', () => {
    const e = pickReset(on(2026, 10, 11, 18))
    expect(e.hero.title).toBe('End of the Day, Leave Work Where It Is')
    expect(e.alts[0].id).toBe('monday-dread')
    const n = pickReset(on(2026, 10, 11, 22))
    expect(n.alts[0].id).toBe('monday-dread')
  })
  it('never shown outside the window (Moment, chips, mind guide)', () => {
    for (const d of [
      on(2026, 10, 12, 12),
      on(2026, 10, 13, 7),
      on(2026, 10, 11, 9),
      on(2026, 10, 9, 22),
    ]) {
      const p = pickReset(d)
      expect([p.hero, ...p.alts, p.quick].map((t) => t.id)).not.toContain('monday-dread')
      expect(
        trackForIntent('cant_start', d, RESETS, new Set(['when-you-cant-start']))?.id
      ).not.toBe('monday-dread')
    }
    expect(
      trackForIntent('cant_start', on(2026, 10, 12, 8), RESETS, new Set(['when-you-cant-start']))
        ?.id
    ).toBe('monday-dread')
  })
})

describe('v2: quick reset', () => {
  it('Just Need a Reset is the quick reset in every slot; never doubles as hero/alt', () => {
    expect(QUICK_RESET_ID).toBe('just-need-a-reset')
    for (let h = 0; h < 24; h++) {
      const p = pickReset(at(h))
      expect(p.quick.title).toBe('Just Need a Reset')
      expect([p.hero, ...p.alts].map((t) => t.id)).not.toContain('just-need-a-reset')
    }
  })
  it('60-Second Reset stays in Explore', () => {
    expect(EXPLORE_GROUPS.flatMap((g) => g.ids)).toContain('60-second-reset')
  })
})

describe('v2: chips prefer a track not played today / not last played', () => {
  it.each([
    [
      'urgent',
      'When Everything Feels Urgent',
      'when-everything-feels-urgent',
      'When Plans Change at the Last Minute',
    ],
    [
      'cant_focus',
      "When You Can't Focus",
      'when-you-cant-focus',
      'When Your Head Has Too Many Tabs Open',
    ],
    ['about_to_reply', 'Before You Reply', 'before-you-reply', 'Before You Hit Send'],
    [
      'big_meeting',
      'Before an Important Meeting',
      'before-an-important-meeting',
      'Between Back-to-Back Meetings',
    ],
  ])('%s: first use → %s; after it → %s', (intent, first, firstId, second) => {
    expect(trackForIntent(intent as never, at(12))?.title).toBe(first)
    expect(trackForIntent(intent as never, at(12), RESETS, new Set([firstId]))?.title).toBe(second)
    // Last played (yesterday) also steers to the second track.
    expect(trackForIntent(intent as never, at(12), RESETS, new Set(), firstId)?.title).toBe(second)
  })
  it('all done today → still avoids the last played', () => {
    const done = new Set(['before-you-reply', 'before-you-hit-send'])
    expect(trackForIntent('about_to_reply', at(12), RESETS, done, 'before-you-hit-send')?.id).toBe(
      'before-you-reply'
    )
  })
})

describe('v2: Explore "New" pill + shelves', () => {
  it('new for 14 days from added', () => {
    const t = RESETS.find((r) => r.id === 'pick-the-one-thing')!
    expect(isNew(t, on(2026, 10, 11, 9))).toBe(true)
    expect(isNew(t, on(2026, 10, 24, 23))).toBe(true)
    expect(isNew(t, on(2026, 10, 25, 0))).toBe(false)
    expect(isNew(RESETS.find((r) => r.id === 'too-much-to-do')!, on(2026, 10, 11, 9))).toBe(false)
  })
  it('three shelves, no "More resets"; every track shelved exactly once', () => {
    expect(EXPLORE_GROUPS.map((g) => g.title).slice(0, 3)).toEqual([
      'During the workday',
      'When it gets to you',
      'Switching off',
    ])
    const ids = EXPLORE_GROUPS.flatMap((g) => g.ids)
    expect(new Set(ids).size).toBe(ids.length)
    // Retired near-duplicates and the 7-day course tracks are not shelved.
    const shelvable = RESETS.filter((t) => !RETIRED_IDS.has(t.id) && !t.id.startsWith('fw-day'))
    expect(ids.length).toBe(shelvable.length)
    for (const id of RETIRED_IDS) expect(ids).not.toContain(id)
  })
  it("each shelf's first 5 rows mix new + existing (≥2 new, ≥2 existing)", () => {
    const d = on(2026, 10, 14, 9)
    for (const g of EXPLORE_GROUPS.slice(0, 3)) {
      const top = g.ids.slice(0, 5).map((id) => RESETS.find((r) => r.id === id)!)
      const fresh = top.filter((t) => isNew(t, d)).length
      expect(fresh).toBeGreaterThanOrEqual(2)
      expect(top.length - fresh).toBeGreaterThanOrEqual(2)
    }
  })
})
